#!/usr/bin/env node
// Post-build SEO guard. Run after `npm run build` (reads dist/):
//   node scripts/check-seo.mjs
// Checks, for every URL in public/sitemap.xml:
//   - a prerendered dist/<path>/index.html exists
//   - its <link rel="canonical"> equals the sitemap URL (and og:url matches)
//   - it has a non-empty <title> and meta description
//   - the URL is not the source of a vercel.json redirect
// Across all pages: titles and descriptions are unique.
// Every city page has a geo.placename starting with its city name.
// Also: /areas/*, /stones/*, /knowledge and its guides, /builders, /areas,
// /commercial-countertops and /solid-surface-countertops ship real body content
// (non-empty #root) and every internal <a href> in that static HTML points at a
// sitemap URL, a known redirect-free path, or a tel:/# link. /knowledge links to
// every guide in the sitemap, and every guide has its text and related links.
// Exits 1 with a list of problems; read-only, writes nothing.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { transform } from 'esbuild';

// The silica guide is prerendered but kept out of the sitemap (noindex) until
// its release gate passes; links to it are valid only while that holds.
const guideSrc = readFileSync(join(import.meta.dirname, '..', 'src', 'data', 'silicaGuide.ts'), 'utf-8');
const { code: guideJs } = await transform(guideSrc, { loader: 'ts', format: 'esm' });
const { SILICA_GUIDE_PATH, silicaGuideReleased } = await import('data:text/javascript;base64,' + Buffer.from(guideJs).toString('base64'));
const GATED_PATHS = new Set(silicaGuideReleased() ? [] : [SILICA_GUIDE_PATH]);

const ROOT = join(import.meta.dirname, '..');
const citySrc = readFileSync(join(ROOT, 'src', 'data', 'cityPages.ts'), 'utf-8');
const { code: cityJs } = await transform(citySrc, { loader: 'ts', format: 'esm' });
const { cityPages } = await import('data:text/javascript;base64,' + Buffer.from(cityJs).toString('base64'));
const DIST = join(ROOT, 'dist');
const ORIGIN = 'https://countertopworldar.com';
const problems = [];

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('check-seo: dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const sitemap = readFileSync(join(ROOT, 'public', 'sitemap.xml'), 'utf-8');
if (!sitemap.trimStart().startsWith('<?xml')) problems.push('sitemap.xml: missing XML declaration');
const opens = (sitemap.match(/<url>/g) || []).length;
const closes = (sitemap.match(/<\/url>/g) || []).length;
if (opens !== closes) problems.push(`sitemap.xml: ${opens} <url> vs ${closes} </url>`);
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (locs.length !== opens) problems.push(`sitemap.xml: ${opens} <url> entries but ${locs.length} <loc>`);
const dupLocs = locs.filter((l, i) => locs.indexOf(l) !== i);
if (dupLocs.length) problems.push(`sitemap.xml: duplicate <loc> ${[...new Set(dupLocs)].join(', ')}`);
for (const m of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) problems.push(`sitemap.xml: bad lastmod ${m[1]}`);
}

const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf-8'));
const redirectSources = new Set(
  (vercel.redirects || []).filter((r) => !r.has).map((r) => r.source),
);

const paths = locs.map((l) => {
  if (!l.startsWith(ORIGIN)) problems.push(`sitemap.xml: off-origin <loc> ${l}`);
  return l.slice(ORIGIN.length) || '/';
});
const pathSet = new Set(paths);

const attr = (html, re) => (html.match(re) || [])[1];
const titles = new Map();
const descs = new Map();

for (const p of paths) {
  const file = p === '/' ? join(DIST, 'index.html') : join(DIST, p.slice(1), 'index.html');
  if (!existsSync(file)) { problems.push(`${p}: in sitemap but no prerendered ${file.slice(ROOT.length + 1)}`); continue; }
  if (redirectSources.has(p)) problems.push(`${p}: in sitemap but is a vercel.json redirect source`);
  const html = readFileSync(file, 'utf-8');
  const expected = ORIGIN + p;
  const canon = (html.match(/<link rel="canonical"[^>]*>/g) || []);
  if (canon.length !== 1) problems.push(`${p}: ${canon.length} canonical tags`);
  const canonHref = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (canonHref !== expected) problems.push(`${p}: canonical ${canonHref} != ${expected}`);
  const ogUrl = attr(html, /<meta property="og:url" content="([^"]+)"/);
  if (ogUrl !== expected) problems.push(`${p}: og:url ${ogUrl} != ${expected}`);
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  if (!title) problems.push(`${p}: empty <title>`);
  if (!desc) problems.push(`${p}: empty meta description`);
  if (title) titles.set(title, [...(titles.get(title) || []), p]);
  if (desc) descs.set(desc, [...(descs.get(desc) || []), p]);
  if ((html.match(/<meta name="robots"[^>]*noindex/gi) || []).length) problems.push(`${p}: noindex on a sitemap URL`);

  const mustHaveBody = p === '/areas' || p === '/builders' || p === '/commercial-countertops' || p === '/solid-surface-countertops' || p === '/knowledge' || p.startsWith('/knowledge/') || p.startsWith('/areas/') || p.startsWith('/stones/');
  if (mustHaveBody) {
    // #root content up to the crawler <noscript> nav (or </body>).
    const start = html.indexOf('<div id="root">');
    const endNs = html.indexOf('<noscript><nav', start);
    const root = start < 0 ? '' : html.slice(start + 15, endNs > 0 ? endNs : html.indexOf('</body>'));
    if (!root || !/<h1[\s>]/.test(root)) problems.push(`${p}: no static <h1> body for non-JS crawlers`);
    const hrefs = [...root.matchAll(/<a\s[^>]*?\bhref="([^"]+)"/g)].map((m) => m[1]);
    if (p === '/knowledge') {
      // The hub is the only page that links to every guide.
      for (const g of paths) if (g.startsWith('/knowledge/') && !hrefs.includes(g)) problems.push(`/knowledge: no static link to ${g}`);
    }
    if (p.startsWith('/knowledge/')) {
      const words = root.replace(/<footer[\s\S]*$/, '').replace(/<[^>]+>/g, ' ').split(/\s+/).length;
      if (words < 300) problems.push(`${p}: static body has only ${words} words`);
      if (/&lt;\/?[a-z]/.test(root)) problems.push(`${p}: HTML code shows as text on the page`);
      if (!/>Related guides</.test(root)) problems.push(`${p}: no static related links`);
    }
    for (const href of hrefs) {
      if (/^(tel:|mailto:|https?:|#)/.test(href)) continue;
      const clean = href.split(/[?#]/)[0] || '/';
      if (redirectSources.has(clean)) problems.push(`${p}: static link to redirecting path ${href}`);
      else if (GATED_PATHS.has(clean)) {
        const gated = join(DIST, clean.slice(1), 'index.html');
        if (!existsSync(gated) || !/<meta name="robots" content="noindex/.test(readFileSync(gated, 'utf-8'))) problems.push(`${p}: gated link ${href} is not a prerendered noindex page`);
      }
      else if (!pathSet.has(clean)) problems.push(`${p}: static link to non-sitemap path ${href}`);
    }
  }
}
for (const city of Object.values(cityPages)) {
  const p = `/areas/${city.slug}`;
  const file = join(DIST, p.slice(1), 'index.html');
  if (!existsSync(file)) { problems.push(`${p}: missing prerendered city page`); continue; }
  const placename = attr(readFileSync(file, 'utf-8'), /<meta name="geo\.placename" content="([^"]*)"/);
  if (!placename?.startsWith(city.cityName)) problems.push(`${p}: geo.placename ${placename} must start with ${city.cityName}`);
}
for (const [t, ps] of titles) if (ps.length > 1) problems.push(`duplicate <title> "${t}" on ${ps.join(', ')}`);
for (const [d, ps] of descs) if (ps.length > 1) problems.push(`duplicate description on ${ps.join(', ')}`);

// The homepage ships its own text, and wrong addresses get a noindex 404 page.
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf-8');
  const text = home.slice(home.indexOf('<div id="root">'), home.indexOf('<noscript><nav')).replace(/<[^>]+>/g, ' ');
  if (text.split(/\s+/).length < 600) problems.push('/: homepage text is missing from the page code');
  const missing = existsSync(join(DIST, '404.html')) ? readFileSync(join(DIST, '404.html'), 'utf-8') : '';
  if (!/<meta name="robots" content="noindex/.test(missing)) problems.push('404.html: missing or not noindex');
  if ((vercel.rewrites || []).some((r) => r.source === '/(.*)')) problems.push('vercel.json: a catch-all rewrite hides the 404 page');
}

if (problems.length) {
  console.error(`check-seo: ${problems.length} problem(s)\n` + problems.map((x) => '  - ' + x).join('\n'));
  process.exit(1);
}
console.log(`check-seo: clean (${paths.length} sitemap URLs checked)`);
