#!/usr/bin/env node
// Production release gate for reviewed safety content. Not part of the build,
// so preview deployments still work. Run before promoting to production:
//   npm run build && npm run check:release
// Exits 1 while any gate is open. Read-only.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { transform } from 'esbuild';

const ROOT = join(import.meta.dirname, '..');
const src = readFileSync(join(ROOT, 'src', 'data', 'silicaGuide.ts'), 'utf-8');
const { code } = await transform(src, { loader: 'ts', format: 'esm' });
const { SILICA_GUIDE_PATH, SILICA_GUIDE_RELEASE: R, silicaGuideReleased } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));

const problems = [];

// Workforce callout: official NSI / ISFA links must be opened and confirmed
// (docs/release-gates/workforce-claims.md).
const wfSrc = readFileSync(join(ROOT, 'src', 'data', 'workforce.ts'), 'utf-8');
const { code: wfCode } = await transform(wfSrc, { loader: 'ts', format: 'esm' });
const { WORKFORCE_RELEASE: W } = await import('data:text/javascript;base64,' + Buffer.from(wfCode).toString('base64'));
if (!W.linksVerified) problems.push('workforce callout: linksVerified is false (open the NSI and ISFA links; see docs/release-gates/workforce-claims.md)');
if (W.linksVerified && !/^\d{4}-\d{2}-\d{2}$/.test(W.linksVerifiedOn)) problems.push('workforce callout: linksVerifiedOn is not set to the actual check date');
const released = silicaGuideReleased();
if (!R.sourcesVerified) problems.push('silica guide: sourcesVerified is false (complete docs/release-gates/silica-guide.md)');
if (!R.safetyReviewApproved) problems.push('silica guide: safetyReviewApproved is false (owner + safety staff sign-off)');
if (!/^\d{4}-\d{2}-\d{2}$/.test(R.reviewedOn)) problems.push('silica guide: reviewedOn is not set to the actual source-review date');

const sitemap = readFileSync(join(ROOT, 'public', 'sitemap.xml'), 'utf-8');
const inSitemap = sitemap.includes(`<loc>https://countertopworldar.com${SILICA_GUIDE_PATH}</loc>`);
if (released && !inSitemap) problems.push(`silica guide is released but ${SILICA_GUIDE_PATH} is missing from public/sitemap.xml`);
if (!released && inSitemap) problems.push(`silica guide is unreleased (noindex) but listed in public/sitemap.xml`);

const built = join(ROOT, 'dist', SILICA_GUIDE_PATH.slice(1), 'index.html');
if (existsSync(built)) {
  const html = readFileSync(built, 'utf-8');
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (released && noindex) problems.push('silica guide is released but the built page is still noindex (rebuild)');
  if (!released && !noindex) problems.push('silica guide is unreleased but the built page is indexable (rebuild)');
} else {
  problems.push('dist/ has no built silica guide; run npm run build first');
}

if (problems.length) {
  console.error('check-release: NOT READY for production\n  - ' + problems.join('\n  - '));
  process.exit(1);
}
console.log('check-release: all release gates passed');
