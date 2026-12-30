#!/usr/bin/env node
// Post-build prerenderer: injects per-route <title>, <meta>, OG, Twitter,
// canonical, and JSON-LD into static HTML files so non-JS crawlers
// (ChatGPT, Perplexity, social scrapers) see correct metadata.
// No browser required — runs on Vercel's build container.

import fs__claims from 'node:fs';
const CLAIMS = JSON.parse(fs__claims.readFileSync(new URL('../src/data/claims.json', import.meta.url)));
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'fs';
import { dirname, join } from 'path';
import { build, transform } from 'esbuild';
import { pathToFileURL } from 'node:url';

// Same rule as telHref() in src/lib/utils.ts: displayed US number -> +1XXXXXXXXXX.
const e164 = (phone) => { const d = phone.replace(/[^0-9]/g, ''); return `+1${d.length === 11 && d.startsWith('1') ? d.slice(1) : d}`; };

const DIST = join(import.meta.dirname, '..', 'dist');

// Import a dependency-free TypeScript module from src/ (single source of
// truth, shared with the React app). esbuild strips the types so plain Node
// can import it.
async function loadTsModule(...pathFromRoot) {
  const source = readFileSync(join(import.meta.dirname, '..', ...pathFromRoot), 'utf-8');
  const { code } = await transform(source, { loader: 'ts', format: 'esm' });
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
}

const { cityPages, SERVICE_REGIONS, SERVICE_AREAS_PAGE, PRIVATE_APPOINTMENT } = await loadTsModule('src', 'data', 'cityPages.ts');
const { CITY_PHOTOS, CITY_PHOTO_KICKERS, CITY_PHOTO_TITLES, HERO_PHOTO_CAPTION, getHeroPhotos } = await loadTsModule('src', 'data', 'cityPhotos.ts');
const { getLandingPages } = await loadTsModule('src', 'data', 'landingPages.ts');
const LANDING_PAGES = Object.values(getLandingPages(CLAIMS));
const { bookPath } = await loadTsModule('src', 'lib', 'bookPath.ts');
const { landingStyles } = await loadTsModule('src', 'components', 'landingStyles.ts');
const { getBuildersContent } = await loadTsModule('src', 'data', 'buildersContent.ts');
const BUILDERS = getBuildersContent(CLAIMS);
const { stonePages } = await loadTsModule('src', 'data', 'stonePages.ts');
const { commercialContent: COMMERCIAL, COMMERCIAL_PATH } = await loadTsModule('src', 'data', 'commercialContent.ts');
const { servicePages: SERVICE_PAGES, SERVICE_LOCATIONS } = await loadTsModule('src', 'data', 'servicePages.ts');
const { silicaGuide: SILICA, SILICA_GUIDE_PATH, SILICA_GUIDE_SOURCES, SILICA_GUIDE_RELEASE, silicaGuideReleased } = await loadTsModule('src', 'data', 'silicaGuide.ts');
const SILICA_RELEASED = silicaGuideReleased();
// Class strings shared with CityPageLayout so the prerendered snapshot paints
// styled (the built CSS is linked in <head>) and visually matches hydration.
const { cityStyles } = await loadTsModule('src', 'components', 'cityPageStyles.ts');
const { WORKFORCE_LINKS } = await loadTsModule('src', 'data', 'workforce.ts');
// Loaded separately (not merged into the cityPages import above) so this patch
// applies independently of the NWA private-appointment patch.
const { CENTRAL_SHOWROOM_SERVICE } = await loadTsModule('src', 'data', 'cityPages.ts');
const ORIGIN = 'https://countertopworldar.com';
const DEFAULT_OG_IMAGE = 'https://storage.googleapis.com/gpt-engineer-file-uploads/wQneyghQcNSs2stXUaHo0G5Qhxe2/social-images/social-1772306326393-countertop_world_northwest_arkansas1.webp';

// Knowledge Center: render the real React pages to HTML, so the text and links
// that crawlers read without JavaScript cannot drift from the page visitors see.
const knowledgeBundlePath = join(DIST, '.knowledge-render.mjs');
const knowledgeBundle = await build({
  stdin: {
    contents: `import { createElement as h } from 'react';
      import { renderToString } from 'react-dom/server';
      import { MemoryRouter, Routes, Route } from 'react-router-dom';
      import KnowledgeCenter from './src/pages/KnowledgeCenter';
      import KnowledgePage from './src/pages/KnowledgePage';
      export { knowledgePages } from './src/data/knowledgePages';
      export const renderKnowledge = (path) => renderToString(
        h(MemoryRouter, { initialEntries: [path] }, h(Routes, null,
          h(Route, { path: '/knowledge', element: h(KnowledgeCenter) }),
          h(Route, { path: '/knowledge/:slug', element: h(KnowledgePage) }))));`,
    resolveDir: join(import.meta.dirname, '..'), loader: 'tsx',
  },
  bundle: true, platform: 'node', format: 'esm', write: false, jsx: 'automatic',
  external: ['react', 'react-dom', 'react-router-dom', 'lucide-react'],
});
writeFileSync(knowledgeBundlePath, knowledgeBundle.outputFiles[0].text);
let knowledgePages, renderKnowledge;
try {
  ({ knowledgePages, renderKnowledge } = await import(pathToFileURL(knowledgeBundlePath).href));
} finally {
  unlinkSync(knowledgeBundlePath);
}
// The silica guide keeps its own static body and release gate (silicaBodyHtml).
const KNOWLEDGE_PATHS = new Set(['/knowledge', ...knowledgePages.map((p) => `/knowledge/${p.slug}`).filter((p) => p !== SILICA_GUIDE_PATH)]);

const routes = [
  // Material pages — head comes from src/data/stonePages.ts, the same
  // fields StonePageLayout passes to applyPageHead (fixes the old mismatch
  // between the prerendered and client-side titles).
  ...Object.values(stonePages).map((st) => ({
    path: `/stones/${st.slug}`,
    title: st.metaTitle,
    description: st.metaDescription,
    ogImage: st.heroImage,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Materials', path: '/#materials' }, { name: st.title, path: `/stones/${st.slug}` }],
  })),
  {
    path: '/builders',
    title: BUILDERS.metaTitle,
    description: BUILDERS.metaDescription,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Builders & Contractors', path: '/builders' }],
  },
  {
    path: COMMERCIAL_PATH,
    title: COMMERCIAL.metaTitle,
    description: COMMERCIAL.metaDescription,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Commercial Countertops', path: COMMERCIAL_PATH }],
  },
  // Text-only service pages (solid surface) from src/data/servicePages.ts.
  ...Object.values(SERVICE_PAGES).map((sp) => ({
    path: sp.path,
    title: sp.metaTitle,
    description: sp.metaDescription,
    ogImage: sp.ogImage,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: sp.breadcrumbName, path: sp.path }],
  })),
  {
    path: '/designers',
    title: 'Designer & Architect Countertop Fabrication in Arkansas | Countertop World',
    description: 'Stone countertop fabrication for designers and architects in Arkansas. Sasso-Lux finishes, digital vein-matching, exotic stone sourcing. Calacatta, Quartzite, Onyx, Marble. Bryant and Rogers showrooms.',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Designers & Architects', path: '/designers' }],
  },
  {
    path: '/book',
    title: 'Book a Showroom Visit — Countertop World',
    description: 'Schedule a showroom visit at Countertop World in Bryant or Rogers, Arkansas. Pick a time that works — no phone tag.',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Book a Visit', path: '/book' }],
  },
  {
    path: '/blog',
    title: 'Blog — Countertop Guides, Pricing & Trends | Countertop World',
    description: 'Countertop guides from an Arkansas fabricator. Granite vs. quartz comparisons, pricing breakdowns, 2026 trends, and maintenance tips.',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }],
  },
  {
    path: '/blog/granite-vs-quartz-countertops-arkansas',
    title: 'Granite vs. Quartz Countertops in Arkansas — Which Is Right for You? | Countertop World',
    description: 'Side-by-side comparison of granite and quartz countertops — durability, cost, maintenance, and style. From a family-owned Arkansas fabricator with 1,000+ slabs in stock.',
    ogImage: '/materials/hero-natural-granite.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: 'Granite vs. Quartz', path: '/blog/granite-vs-quartz-countertops-arkansas' }],
  },
  {
    path: '/blog/countertop-cost-arkansas-2026',
    title: 'Countertop Cost in Arkansas (2026) — Real Pricing by Material | Countertop World',
    description: 'Real countertop pricing from an Arkansas fabricator. Granite $40–$100/sf, quartz $50–$120/sf, quartzite $60–$150/sf — installed. Sample budgets, what\'s included, and how to save.',
    ogImage: '/materials/hero-engineered-quartz.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: 'Countertop Cost 2026', path: '/blog/countertop-cost-arkansas-2026' }],
  },
  {
    path: '/blog/countertop-trends-arkansas-2026',
    title: '2026 Countertop Trends in Arkansas — Materials, Colors & Finishes | Countertop World',
    description: 'What Arkansas homeowners are choosing for countertops in 2026. Warm neutrals, honed finishes, quartzite, waterfall edges, and the move away from gray. From our showroom floor.',
    ogImage: '/materials/hero-quartzite.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: '2026 Trends', path: '/blog/countertop-trends-arkansas-2026' }],
  },
  {
    path: '/blog/leathered-granite-countertops-arkansas',
    title: 'Leathered Granite Countertops in Arkansas — What It Is & Why It\'s Trending | Countertop World',
    description: 'Leathered granite explained — how it\'s made, cost premium, best colors, pros and cons. From an Arkansas fabricator that actually does the finishing in-house.',
    ogImage: '/materials/hero-natural-granite.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: 'Leathered Granite', path: '/blog/leathered-granite-countertops-arkansas' }],
  },
  {
    path: '/blog/how-to-choose-countertop-fabricator-arkansas',
    title: 'How to Choose a Countertop Fabricator in Arkansas — 10 Questions to Ask | Countertop World',
    description: 'The fabricator matters more than the stone. 10 questions to ask before signing, red flags to watch for, and what separates great fabrication from average work.',
    ogImage: '/materials/hero-engineered-quartz.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: 'Choosing a Fabricator', path: '/blog/how-to-choose-countertop-fabricator-arkansas' }],
  },
  {
    path: '/blog/outdoor-kitchen-countertops-arkansas',
    title: 'Outdoor Kitchen Countertops in Arkansas — Best Materials for Hot Summers & Ice Storms | Countertop World',
    description: 'Which countertop materials survive Arkansas heat, humidity, and freeze-thaw cycles outdoors? Granite, quartzite, porcelain — ranked by durability, cost, and maintenance.',
    ogImage: '/materials/hero-quartzite.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: 'Outdoor Countertops', path: '/blog/outdoor-kitchen-countertops-arkansas' }],
  },
  // Knowledge Center — silica guide (text-only; noindex draft until its
  // release gate in src/data/silicaGuide.ts is passed).
  {
    path: SILICA_GUIDE_PATH,
    title: SILICA.metaTitle,
    description: SILICA.metaDescription,
    ogImage: `${ORIGIN}/og/knowledge.png`,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Silica and Silicosis', path: SILICA_GUIDE_PATH }],
  },
  // Knowledge Center
  {
    path: '/knowledge',
    title: 'Stone Knowledge Center — Countertop Guides | Countertop World',
    description: 'Everything you need to know about countertop materials, fabrication, pricing, and care. Straight talk from an Arkansas stone fabricator.',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }],
  },
  {
    path: '/knowledge/stone-types-compared',
    title: 'Types of Countertop Materials Compared (2026) | Countertop World Arkansas',
    description: 'Six countertop materials compared side by side — cost, durability, maintenance, heat resistance, and best uses. Honest breakdown from an Arkansas fabricator.',
    ogImage: '/materials/hero-natural-granite.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Types of Countertop Materials Compared', path: '/knowledge/stone-types-compared' }],
  },
  {
    path: '/knowledge/countertop-fabrication-process',
    title: 'Countertop Fabrication Process Explained | Countertop World Arkansas',
    description: 'How countertops are made — laser templating, CNC cutting, seam placement, edge profiles, and installation. Step-by-step from an Arkansas fabricator.',
    ogImage: '/materials/hero-quartzite.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Fabrication Process', path: '/knowledge/countertop-fabrication-process' }],
  },
  {
    path: '/knowledge/countertop-pricing-guide',
    title: 'Countertop Pricing Guide (2026) | Countertop World Arkansas',
    description: 'What countertops actually cost in Arkansas — material ranges, fabrication fees, edge profiles, cutouts, and what drives the final price. No guessing.',
    ogImage: '/materials/hero-engineered-quartz.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Pricing Guide', path: '/knowledge/countertop-pricing-guide' }],
  },
  {
    path: '/knowledge/countertop-care-maintenance',
    title: 'Countertop Care & Maintenance Guide | Countertop World Arkansas',
    description: 'How to clean, seal, and protect every countertop material — granite, quartz, quartzite, marble, porcelain, and soapstone. From an Arkansas fabricator.',
    ogImage: '/materials/hero-marble.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Care & Maintenance', path: '/knowledge/countertop-care-maintenance' }],
  },
  {
    path: '/knowledge/countertop-design-selection',
    title: 'Countertop Design & Selection Guide | Countertop World Arkansas',
    description: 'How to choose the right countertop material, color, edge profile, and finish for your kitchen or bathroom. Practical guidance from an Arkansas fabricator.',
    ogImage: '/materials/hero-porcelain.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Design & Selection', path: '/knowledge/countertop-design-selection' }],
  },
  {
    path: '/knowledge/working-with-countertop-professionals',
    title: 'Working with Countertop Professionals | Countertop World Arkansas',
    description: 'What to expect when working with a countertop fabricator — timelines, communication, builder coordination, and how to avoid common project delays.',
    ogImage: '/materials/hero-natural-granite.webp',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Working with Professionals', path: '/knowledge/working-with-countertop-professionals' }],
  },
  // Knowledge Center — Cluster Pages
  {
    path: '/knowledge/quartzite-vs-quartz-difference',
    title: 'Quartzite vs Quartz: What\'s the Difference? | Countertop World',
    description: 'Quartzite is natural stone. Quartz is engineered. They sound alike but perform differently. Here is how to tell them apart and choose the right one.',
    ogImage: '/og/knowledge-quartzite-vs-quartz-difference.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Quartzite vs Quartz', path: '/knowledge/quartzite-vs-quartz-difference' }],
  },
  {
    path: '/knowledge/is-marble-right-for-your-kitchen',
    title: 'Is Marble Right for Your Kitchen? | Countertop World',
    description: 'Marble etches, stains, and requires more care than any other countertop. Some people love it anyway. Here is how to decide.',
    ogImage: '/og/knowledge-is-marble-right-for-your-kitchen.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Is Marble Right for Your Kitchen?', path: '/knowledge/is-marble-right-for-your-kitchen' }],
  },
  {
    path: '/knowledge/best-countertop-material-for-kitchens',
    title: 'Best Countertop Material for Kitchens (2026) | Countertop World',
    description: 'There is no single best kitchen countertop. The right material depends on how you cook, how you clean, and what you want in ten years.',
    ogImage: '/og/knowledge-best-countertop-material-for-kitchens.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Best Countertop Material', path: '/knowledge/best-countertop-material-for-kitchens' }],
  },
  {
    path: '/knowledge/what-is-laser-templating',
    title: 'What Is Laser Templating for Countertops? | Countertop World',
    description: 'Laser templating measures your kitchen to 1/32-inch accuracy. Here is what happens during the appointment and why it replaced cardboard templates.',
    ogImage: '/og/knowledge-what-is-laser-templating.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Laser Templating', path: '/knowledge/what-is-laser-templating' }],
  },
  {
    path: '/knowledge/countertop-edge-profiles-guide',
    title: 'Countertop Edge Profiles Guide | Countertop World',
    description: 'Eased, beveled, bullnose, ogee, waterfall, mitered — every countertop edge profile explained with cost, style, and when to use each one.',
    ogImage: '/og/knowledge-countertop-edge-profiles-guide.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Edge Profiles Guide', path: '/knowledge/countertop-edge-profiles-guide' }],
  },
  {
    path: '/knowledge/countertop-seam-placement',
    title: 'Countertop Seam Placement Guide | Countertop World',
    description: 'Every long countertop run needs a seam. Where it falls affects strength, appearance, and longevity. Here is how fabricators decide.',
    ogImage: '/og/knowledge-countertop-seam-placement.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Seam Placement', path: '/knowledge/countertop-seam-placement' }],
  },
  {
    path: '/knowledge/countertop-remnants-save-money',
    title: 'Countertop Remnants in Arkansas | Save 40-60% | Countertop World',
    description: 'Learn how countertop remnants can save you 40-60% on bathroom vanities, bar tops, and small projects. Same premium stone, professional fabrication.',
    ogImage: '/og/knowledge-countertop-remnants-save-money.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Countertop Remnants', path: '/knowledge/countertop-remnants-save-money' }],
  },
  {
    path: '/knowledge/what-is-included-countertop-quote',
    title: 'What\'s Included in a Countertop Quote? | Countertop World',
    description: 'Learn what line items belong in a countertop quote, what is usually excluded, and how to compare estimates apples to apples.',
    ogImage: '/og/knowledge-what-is-included-countertop-quote.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'What\'s in a Quote?', path: '/knowledge/what-is-included-countertop-quote' }],
  },
  {
    path: '/knowledge/countertop-cost-by-kitchen-size',
    title: 'Countertop Cost by Kitchen Size | Arkansas Budget Guide 2026',
    description: 'What countertops actually cost for small, medium, large, and custom kitchens in Arkansas. Real budget ranges by square footage.',
    ogImage: '/og/knowledge-countertop-cost-by-kitchen-size.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Cost by Kitchen Size', path: '/knowledge/countertop-cost-by-kitchen-size' }],
  },
  {
    path: '/knowledge/how-to-seal-granite-countertops',
    title: 'How to Seal Granite Countertops | Countertop World',
    description: 'Learn when your Granite countertops actually need sealing, how to do it right, and the common mistakes that waste your time and money.',
    ogImage: '/og/knowledge-how-to-seal-granite-countertops.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'How to Seal Granite', path: '/knowledge/how-to-seal-granite-countertops' }],
  },
  {
    path: '/knowledge/fix-marble-etch-marks',
    title: 'How to Fix Marble Etch Marks | Countertop World',
    description: 'Learn what causes etch marks on Marble countertops, how to remove light etching yourself, when to call a professional, and how to prevent new ones.',
    ogImage: '/og/knowledge-fix-marble-etch-marks.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Fix Marble Etch Marks', path: '/knowledge/fix-marble-etch-marks' }],
  },
  {
    path: '/knowledge/outdoor-countertop-winter-care',
    title: 'Outdoor Countertop Winter Care | Arkansas Freeze-Thaw Guide',
    description: 'How to protect outdoor countertops from Arkansas freeze-thaw cycles. Sealing schedules, winter prep, material guidance, and spring recovery.',
    ogImage: '/og/knowledge-outdoor-countertop-winter-care.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Outdoor Winter Care', path: '/knowledge/outdoor-countertop-winter-care' }],
  },
  {
    path: '/knowledge/waterfall-countertop-island-guide',
    title: 'Waterfall Countertop Islands: Design & Cost | Countertop World',
    description: 'How waterfall countertop islands are fabricated, what they cost, which materials work best, and when the investment makes sense.',
    ogImage: '/og/knowledge-waterfall-countertop-island-guide.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Waterfall Islands', path: '/knowledge/waterfall-countertop-island-guide' }],
  },
  {
    path: '/knowledge/mixing-countertop-materials',
    title: 'Mixing Countertop Materials | Countertop World',
    description: 'When and how to mix countertop materials in your kitchen or bathroom. Design rules, common pairings, and cost benefits.',
    ogImage: '/og/knowledge-mixing-countertop-materials.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Mixing Materials', path: '/knowledge/mixing-countertop-materials' }],
  },
  {
    path: '/knowledge/honed-vs-polished-countertops',
    title: 'Honed vs Polished Countertops | Countertop World',
    description: 'The real differences between honed, polished, and leathered countertop finishes. How each affects maintenance, color, and durability.',
    ogImage: '/og/knowledge-honed-vs-polished-countertops.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Honed vs Polished', path: '/knowledge/honed-vs-polished-countertops' }],
  },
  {
    path: '/knowledge/countertop-project-timeline',
    title: 'Countertop Project Timeline | Countertop World',
    description: 'How long a countertop project takes from first call to finished install. Typical phases, common delays, and how to stay on schedule.',
    ogImage: '/og/knowledge-countertop-project-timeline.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Project Timeline', path: '/knowledge/countertop-project-timeline' }],
  },
  {
    path: '/knowledge/builder-countertop-program',
    title: 'Builder Countertop Programs | Countertop World',
    description: 'How builder countertop programs work — volume pricing, priority scheduling, dedicated account management, and streamlined specs.',
    ogImage: '/og/knowledge-builder-countertop-program.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Builder Program', path: '/knowledge/builder-countertop-program' }],
  },
  {
    path: '/knowledge/questions-to-ask-countertop-fabricator',
    title: 'Questions to Ask a Countertop Fabricator | Countertop World',
    description: '12 essential questions to ask any countertop fabricator before signing — about the shop, the quote, the process, and the warranty.',
    ogImage: '/og/knowledge-questions-to-ask-countertop-fabricator.png',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Knowledge Center', path: '/knowledge' }, { name: 'Questions to Ask', path: '/knowledge/questions-to-ask-countertop-fabricator' }],
  },
  // City / Service Area pages — titles and descriptions come straight from
  // src/data/cityPages.ts (the same fields CityPageLayout sends to
  // applyPageHead), so the prerendered head can never drift from the app.
  {
    path: '/areas',
    title: SERVICE_AREAS_PAGE.metaTitle,
    description: SERVICE_AREAS_PAGE.metaDescription,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Service Areas', path: '/areas' }],
  },
  ...Object.values(cityPages).map((city) => ({
    path: `/areas/${city.slug}`,
    title: city.metaTitle,
    description: city.metaDescription,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Service Areas', path: '/areas' }, { name: city.cityName, path: `/areas/${city.slug}` }],
  })),
  // Ad landing pages (noindex, not in the sitemap; see src/data/landingPages.ts).
  ...LANDING_PAGES.map((page) => ({ path: page.path, title: page.metaTitle, description: page.metaDescription })),
  // Legal / compliance
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | Countertop World',
    description: 'How Countertop World LLC collects, uses, and protects your information, including our SMS / text messaging practices. We never share your SMS consent or mobile information with third parties for marketing.',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy-policy' }],
  },
  {
    path: '/sms-terms',
    title: 'SMS Terms of Service | Countertop World',
    description: 'Countertop World LLC SMS Terms of Service: message types, frequency, message & data rates, STOP/HELP keywords, and how we protect your mobile information.',
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'SMS Terms', path: '/sms-terms' }],
  },
];

const rawTemplate = readFileSync(join(DIST, 'index.html'), 'utf-8');

// Static in-body links for non-JS crawlers. The React app renders these same
// links in its footer at runtime, but the raw SPA shell has no anchors at all,
// which leaves every route looking orphaned to crawlers that skip JavaScript.
// A <noscript> nav keeps them out of the browser while giving raw-HTML
// fetchers a real link graph.
const CRAWL_LINKS = [
  ['/', 'Home'],
  ['/stones/engineered-quartz', 'Engineered Quartz'],
  ['/stones/natural-granite', 'Natural Granite'],
  ['/stones/marble', 'Marble'],
  ['/stones/quartzite', 'Quartzite'],
  ['/stones/porcelain', 'Porcelain'],
  ['/stones/soapstone-onyx', 'Soapstone and Onyx'],
  ['/builders', 'Builders'],
  ['/commercial-countertops', 'Commercial Countertops'],
  ['/solid-surface-countertops', 'Solid Surface Countertops'],
  ['/designers', 'Designers'],
  ['/book', 'Book a Visit'],
  ['/knowledge', 'Knowledge Center'],
  ['/blog', 'Blog'],
  ['/areas', 'Service Areas'],
  ...Object.values(cityPages).map((c) => [`/areas/${c.slug}`, `Countertops in ${c.cityName}, AR`]),
];
const noscriptNav = `<noscript><nav aria-label="Site links">${CRAWL_LINKS.map(([href, label]) => `<a href="${href}">${label}</a>`).join('\n')}</nav></noscript>`;
const template = rawTemplate.replace('</body>', `${noscriptNav}\n  </body>`);

// The homepage is served from the base index.html (it is not in the routes
// list), so write the link-enriched shell back for "/" and the SPA fallback.
writeFileSync(join(DIST, 'index.html'), template);

function resolveImage(route) {
  // An explicit absolute ogImage wins (same rule as src/lib/pageHead.ts).
  // Only the service pages and the silica guide pass one; stone heroImage paths are relative and
  // keep resolving to their /og/ cards as before.
  if (typeof route.ogImage === 'string' && route.ogImage.startsWith('http')) return route.ogImage;
  const slug = route.path === '/' ? 'home' : route.path.slice(1).replace(/\//g, '-');
  return `${ORIGIN}/og/${slug}.png`;
}

function buildMetaTags(route) {
  const canonical = ORIGIN + route.path;
  const image = resolveImage(route);

  const tags = [
    `<meta name="description" content="${esc(route.description)}">`,
    `<link rel="canonical" href="${canonical}">`,
    `<meta property="og:title" content="${esc(route.title)}">`,
    `<meta property="og:description" content="${esc(route.description)}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:image" content="${image}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(route.title)}">`,
    `<meta name="twitter:description" content="${esc(route.description)}">`,
    `<meta name="twitter:image" content="${image}">`,
  ];

  if (route.breadcrumbs) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: route.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: ORIGIN + b.path,
      })),
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
  }

  return tags.join('\n    ');
}

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Escape text and convert inline [label](/path) links to anchors.
function inline(s) {
  return esc(s).replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    `<a href="$2" class="${cityStyles.inlineLink}">$1</a>`,
  );
}

// Plain-text version of a paragraph (links flattened to their labels),
// used for JSON-LD where markup does not belong.
function plain(s) {
  return s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
}

// Static, crawlable HTML for a city page, injected into <div id="root">.
// React's createRoot() replaces this content on hydration, so browsers see
// the full interactive page while raw-HTML fetchers (and crawlers that skip
// JS) see the real per-city content instead of an empty SPA shell.
//
// The markup carries the same Tailwind classes CityPageLayout uses (via the
// shared cityStyles module), so the pre-hydration paint is styled — dark
// background, correct type — instead of a bare unstyled wall of text. The
// content stays fully visible to crawlers; no display/visibility tricks.
// Owner-approved private showroom appointment callout (static twin of
// src/components/PrivateAppointmentCallout.tsx). The lead form needs JS, so
// the static CTA names the form and the Rogers phone number.
function privateAppointmentHtml() {
  const c = cityStyles;
  const P = PRIVATE_APPOINTMENT;
  return `<aside aria-labelledby="private-appointment-heading-ssr"><p class="${c.kicker}">${esc(P.kicker)}</p><h2 id="private-appointment-heading-ssr" class="${c.sectionHeading}">${esc(P.heading)}</h2><p class="${c.sectionParagraph}">${esc(P.lead)} ${esc(P.body)}</p><p class="${c.sectionParagraph}">${esc(P.howTo)} ${esc(P.hours)}</p><p class="${c.sectionParagraph}"><strong>${esc(P.cta)}</strong> through the form on this page, or call <a href="tel:+14799009119" class="${c.inlineLink}">(479) 900-9119</a>.</p></aside>`;
}

function cityPhotoGalleryHtml(city) {
  const photos = CITY_PHOTOS[city.slug];
  if (!photos?.length) return '';
  const c = cityStyles;
  const title = CITY_PHOTO_TITLES[city.slug] ?? HERO_PHOTO_CAPTION;
  const images = photos.map((photo) => `<div class="${c.galleryCell}"><img src="${esc(photo.src800)}" srcset="${esc(photo.src800)} 800w, ${esc(photo.src1600)} 1600w" sizes="${c.gallerySizes}" width="${photo.w}" height="${photo.h}" loading="lazy" decoding="async" alt="${esc(photo.alt)}" class="${c.galleryImage}"></div>`).join('\n');
  return `<section aria-labelledby="city-photos-heading" class="${c.gallerySection}"><div class="${c.inner}"><p class="${c.kicker}">${CITY_PHOTO_KICKERS[city.slug] ?? 'REAL PROJECTS'}</p><h2 id="city-photos-heading" class="${c.sectionHeading}">${esc(title)}</h2><div class="${c.galleryGrid}">${images}</div></div></section>`;
}

// Static twin of src/components/CityHeroPhotos.tsx. No lazy loading here: a lazy
// image makes the browser lay the page out before the CSS arrives, which counts
// as a layout shift. The photos are small: about 50 KB each at the size a phone picks.
function cityHeroPhotosHtml(city) {
  const photos = getHeroPhotos(city.slug);
  if (!photos.length) return '';
  const c = cityStyles;
  const images = photos.map((p, i) => `<img src="${p.src}" srcset="${p.srcSet}" sizes="${c.heroPhotoSizes}" width="${p.width}" height="${p.height}" loading="eager" fetchpriority="${i === 0 ? 'high' : 'low'}" decoding="async" alt="${esc(p.alt)}" class="${c.heroPhoto}">`).join('\n');
  return `<div class="${c.heroStack}">${images}<p class="${c.heroCaption}">${esc(HERO_PHOTO_CAPTION)}</p></div>`;
}

// Same lucide icons the React buttons use, so button widths (and wrapping on
// phones) match and the photos do not jump when React takes over.
const svgIcon = (paths) => `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICON_ARROW = svgIcon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');
const ICON_PHONE = svgIcon('<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>');

function cityBodyHtml(city) {
  const c = cityStyles;
  const s = city.nearestShowroom;
  const tel = e164(s.phone);
  const h2 = `${c.sectionHeading} ${c.sectionHeadingSpacing}`;
  const parts = [];
  parts.push(`<div class="${c.heroShell}">`);
  parts.push(`<section class="${c.heroSection}"><div class="${c.heroGrid}"><div class="${c.heroText}">`);
  parts.push(`<p class="${c.kicker}">Service Area</p>`);
  parts.push(`<h1 class="${c.heroH1}${city.heroHeading ? ' text-balance' : ''}">${esc(city.heroHeading?.lead ?? `Countertops in ${city.cityName},`)} <br><span class="${c.heroH1Accent}${city.heroHeading ? ' block' : ''}">${esc(city.heroHeading?.accent ?? 'Arkansas.')}</span></h1>`);
  parts.push(`<p class="${c.heroLead}">${inline(city.heroSubtitle)}</p>`);
  parts.push(`<div class="${c.heroButtons}"><a href="${bookPath(city.region)}" class="${c.heroPrimaryButton}">Schedule a visit ${ICON_ARROW}</a><a href="tel:${tel}" class="${c.heroPhoneButton}">${ICON_PHONE} ${esc(s.phone)}</a></div>`);
  parts.push(`</div>${cityHeroPhotosHtml(city)}</div></section>`);
  parts.push(`<div class="${c.staticBody}">`);
  parts.push(`<article class="${c.inner}">`);
  parts.push(
    `<p class="${c.showroomLine}"><strong>${esc(s.name)}</strong> · ${esc(s.address)} · <a href="tel:${tel}" class="${c.inlineLink}">${esc(s.phone)}</a> · ${esc(s.hours)} · From ${esc(city.cityName)}: ${esc(city.driveTime)}</p>`,
  );
  parts.push(`<h2 class="${c.sectionHeading}">Serving ${esc(city.cityName)} homeowners and builders</h2>`);
  parts.push(`<p class="${c.sectionParagraph}">${inline(city.localContext)}</p>`);
  for (const section of city.sections) {
    parts.push(`<h2 class="${h2}">${esc(section.heading)}</h2>`);
    for (const p of section.paragraphs) parts.push(`<p class="${c.sectionParagraph}">${inline(p)}</p>`);
  }
  if (city.privateAppointment) parts.push(privateAppointmentHtml());
  if (city.workforceCallout) parts.push(workforceCalloutHtml());
  if (city.safetyCallout) parts.push(safetyCalloutHtml());
  const gallery = cityPhotoGalleryHtml(city);
  if (gallery) parts.push(gallery);
  if (city.centralShowroomService) parts.push(centralShowroomServiceHtml(s));
  parts.push(`<h2 class="${h2}">Common questions from ${esc(city.cityName)} homeowners</h2>`);
  for (const f of city.faq) {
    parts.push(`<h3 class="${c.faqQuestion}">${esc(f.q)}</h3>`);
    parts.push(`<p class="${c.faqAnswer}">${esc(f.a)}</p>`);
  }
  parts.push(
    `<p class="${c.sectionParagraph} ${c.sectionHeadingSpacing}">Also serving: ${city.nearbyAreas.map((a) => `<a href="/areas/${a.slug}" class="${c.inlineLink}">${esc(a.name)}, AR</a>`).join(' · ')} · <a href="/areas" class="${c.inlineLink}">All service areas</a> · <a href="/builders" class="${c.inlineLink}">Builder &amp; contractor program</a></p>`,
  );
  parts.push(
    `<p class="${c.sectionParagraph}"><a href="${bookPath(city.region)}" class="${c.inlineLink}">Book a showroom visit</a> or call <a href="tel:${tel}" class="${c.inlineLink}">${esc(s.phone)}</a> for a complimentary design consultation for your ${esc(city.cityName)} project.</p>`,
  );
  parts.push('</article>');
  parts.push('</div>');
  parts.push('</div>');
  return parts.join('\n      ');
}

// Static first paint of an ad landing page (AdLandingLayout.tsx). The calendar
// needs JS, so its card is an empty box of the same size and nothing jumps.
function landingBodyHtml(page) {
  const l = landingStyles;
  const tel = e164(page.showroom.phone);
  const check = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="text-stone-gold mt-0.5 shrink-0"><path d="M20 6 9 17l-5-5"/></svg>`;
  return [
    `<div class="${l.shell}"><header class="${l.header}"><div class="${l.headerInner}"><a href="/" class="${l.logo}">Countertop World</a><a href="tel:${tel}" class="${l.headerPhone}">${ICON_PHONE} ${esc(page.showroom.phone)}</a></div></header>`,
    `<section class="${l.heroSection}"><div class="${l.heroGrid}"><div class="${l.heroText}"><p class="${l.kicker}">${esc(page.kicker)}</p>`,
    `<h1 class="${l.h1}">${esc(page.h1)} <span class="${l.h1Accent}">${esc(page.h1Accent)}</span></h1><p class="${l.lead}">${esc(page.lead)}</p>`,
    `<ul class="${l.points}">${page.points.map((p) => `<li class="${l.point}">${check}${esc(p)}</li>`).join('')}</ul>`,
    `<div class="${l.buttons}"><a href="/book" class="${l.primaryButton}">Book a visit ${ICON_ARROW}</a><a href="tel:${tel}" class="${l.phoneButton}">${ICON_PHONE} Call ${esc(page.showroom.phone)}</a></div></div>`,
    `<div class="${l.calendarCard}"><div class="${l.calendarHead}"><h2 class="text-[19px] text-vein-white font-medium tracking-tight mb-1">${esc(page.calendar.heading)}</h2><p class="text-[14px] text-cool-gray font-light">Add your details, then pick a day and time.</p></div><div class="${l.calendarFrame}"></div></div>`,
    `<div class="${l.showroomPhotos}">${page.showroomPhotos.map((p) => `<img src="${p.src800}" srcset="${p.src800} 800w, ${p.src1600} 1600w" sizes="${l.photoSizes}" width="${p.w}" height="${p.h}" decoding="async" alt="${esc(p.alt)}" class="${l.photo}">`).join('')}</div></div></section>`,
    `<section class="${l.section}"><div class="${l.inner}"><h2 class="${l.h2}">Come see us in ${esc(page.calendar.preferredLocation)}.</h2><p class="${l.text}">${esc(page.showroom.address)}. ${esc(page.showroom.hours)}.</p>${page.faq.map((f) => `<h3 class="${l.h3} mt-6">${esc(f.q)}</h3><p class="${l.text}">${esc(f.a)}</p>`).join('')}</div></section></div>`,
  ].join('\n      ');
}

// Owner-approved Bryant private appointment callout (static twin of
// src/components/ShowroomServiceCallout.tsx). The lead form needs JS, so the
// static CTA gives the showroom phone number.
function centralShowroomServiceHtml(showroom) {
  const c = cityStyles;
  const P = CENTRAL_SHOWROOM_SERVICE;
  return `<aside aria-labelledby="showroom-service-heading-ssr"><p class="${c.kicker}">${esc(P.kicker)}</p><h2 id="showroom-service-heading-ssr" class="${c.sectionHeading}">${esc(P.heading)}</h2><p class="${c.sectionParagraph}">${esc(P.body)}</p><p class="${c.sectionParagraph}">${esc(P.howTo)} ${esc(P.hours)}</p><p class="${c.sectionParagraph}"><strong>${esc(P.cta)}</strong>: call <a href="tel:${e164(showroom.phone)}" class="${c.inlineLink}">${esc(showroom.phone)}</a>.</p></aside>`;
}

// Static, crawlable HTML for the /areas index (same idea as cityBodyHtml).
function areasBodyHtml() {
  const c = cityStyles;
  const h2 = `${c.sectionHeading} ${c.sectionHeadingSpacing}`;
  const parts = [`<div class="${c.pageWrap}">`, `<article class="${c.inner}">`];
  parts.push(`<p class="${c.kicker}">Service Areas</p>`);
  parts.push(`<h1 class="${c.h1}">${esc(SERVICE_AREAS_PAGE.h1)}</h1>`);
  parts.push(`<p class="${c.heroParagraph}">${esc(SERVICE_AREAS_PAGE.intro)}</p>`);
  for (const region of SERVICE_REGIONS) {
    const tel = region.phoneHref.replace(/^tel:/, '');
    parts.push(`<h2 class="${h2}">${esc(region.name)}</h2>`);
    parts.push(`<p class="${c.showroomLine}">${esc(region.showroom)}: ${esc(region.address)} · <a href="tel:${tel}" class="${c.inlineLink}">${esc(region.phone)}</a></p>`);
    const cities = Object.values(cityPages).filter((city) => city.region === region.key);
    parts.push(`<ul>${cities.map((city) => `<li class="${c.sectionParagraph}"><a href="/areas/${city.slug}" class="${c.inlineLink}">Countertops in ${esc(city.cityName)}, AR</a> — ${esc(city.driveTime)}</li>`).join('')}</ul>`);
  }
  parts.push(`<p class="${c.sectionParagraph} ${c.sectionHeadingSpacing}">${esc(SERVICE_AREAS_PAGE.outro)} <a href="/book" class="${c.inlineLink}">Book a showroom visit</a> · <a href="/builders" class="${c.inlineLink}">Builder &amp; contractor program</a></p>`);
  parts.push('</article>', '</div>');
  return parts.join('\n      ');
}

// Static, crawlable HTML for /builders, from the same copy module the React
// page renders. The lead form is not reproduced (it needs JS); the static
// snapshot points to the phone numbers and /book instead.
function buildersBodyHtml() {
  const c = cityStyles;
  const b = BUILDERS;
  const h2 = `${c.sectionHeading} ${c.sectionHeadingSpacing}`;
  const parts = [`<div class="${c.pageWrap}">`, `<article class="${c.inner}">`];
  parts.push(`<p class="${c.kicker}">${esc(b.kicker)}</p>`);
  parts.push(`<h1 class="${c.h1}">${esc(b.h1Lead)} ${esc(b.h1Accent)}</h1>`);
  parts.push(`<p class="${c.heroParagraph}">${esc(b.heroSubtitle)}</p>`);
  parts.push(`<h2 class="${h2}">${esc(b.benefitsHeading)}</h2>`);
  for (const x of b.benefits) parts.push(`<h3 class="${c.faqQuestion}">${esc(x.title)}</h3><p class="${c.faqAnswer}">${esc(x.desc)}</p>`);
  parts.push(`<h2 class="${h2}">${esc(b.servicesHeading)}</h2>`);
  parts.push(`<p class="${c.sectionParagraph}">General contractor on a commercial build? See <a href="/commercial-countertops" class="${c.inlineLink}">commercial countertop fabrication</a>.</p>`);
  for (const x of b.services) parts.push(`<h3 class="${c.faqQuestion}">${esc(x.title)}</h3><p class="${c.faqAnswer}">${esc(x.desc)}</p>`);
  parts.push(`<h2 class="${h2}">${esc(b.stepsHeading)}</h2>`);
  parts.push(`<ol>${b.steps.map((x) => `<li class="${c.sectionParagraph}"><strong>${esc(x.title)}</strong> ${esc(x.desc)}</li>`).join('')}</ol>`);
  parts.push(`<p class="${c.sectionParagraph}">Materials: ${b.materials.map((m) => `<a href="${m.link}" class="${c.inlineLink}">${esc(m.name)}</a>`).join(' · ')}</p>`);
  parts.push(workforceCalloutHtml());
  parts.push(safetyCalloutHtml());
  parts.push(`<h2 class="${h2}">${esc(b.faqHeading)}</h2>`);
  for (const f of b.faq) parts.push(`<h3 class="${c.faqQuestion}">${esc(f.q)}</h3><p class="${c.faqAnswer}">${esc(f.a)}</p>`);
  parts.push(`<h2 class="${h2}">${esc(b.areasHeading)}</h2>`);
  parts.push(`<p class="${c.sectionParagraph}">${esc(b.areasSubtitle)}</p>`);
  for (const region of SERVICE_REGIONS) {
    const cities = Object.values(cityPages).filter((city) => city.region === region.key);
    parts.push(`<p class="${c.sectionParagraph}"><strong>${esc(region.name)}:</strong> ${cities.map((city) => `<a href="/areas/${city.slug}" class="${c.inlineLink}">${esc(city.cityName)}, AR</a>`).join(' · ')}</p>`);
  }
  parts.push(`<p class="${c.sectionParagraph}"><a href="/areas" class="${c.inlineLink}">All service areas</a></p>`);
  parts.push(`<p class="${c.sectionParagraph} ${c.sectionHeadingSpacing}">${SERVICE_REGIONS.map((r) => `${esc(r.showroom.replace(/^Served from our /, '').replace(/ showroom$/, ''))}: <a href="${r.phoneHref}" class="${c.inlineLink}">${esc(r.phone)}</a>`).join(' · ')} · <a href="/book" class="${c.inlineLink}">Book a showroom visit</a></p>`);
  parts.push('</article>', '</div>');
  return parts.join('\n      ');
}


// Static, crawlable HTML for a material page. Mirrors every StonePageLayout
// tab panel (the app renders all panels in the DOM too) plus the local block.
function stoneBodyHtml(st) {
  const c = cityStyles;
  const h2 = `${c.sectionHeading} ${c.sectionHeadingSpacing}`;
  const p = (html) => `<p class="${c.sectionParagraph}">${html}</p>`;
  const cards = (list) => list.map((x) => `<h3 class="${c.faqQuestion}">${esc(x.title)}</h3><p class="${c.faqAnswer}">${esc(x.desc)}</p>`).join('');
  const parts = [`<div class="${c.pageWrap}">`, `<article class="${c.inner}">`];
  parts.push(`<p class="${c.kicker}">${esc(st.tag)}</p>`);
  parts.push(`<h1 class="${c.h1}">${esc(st.h1 ?? st.title)}</h1>`);
  parts.push(`<p class="${c.heroParagraph}">${esc(st.subtitle)}</p>`);
  for (const s of st.lead ?? []) {
    parts.push(`<h2 class="${h2}">${esc(s.heading)}</h2>`, ...(s.paragraphs ?? []).map((x) => p(esc(x))));
    if (s.table) parts.push(`<table><thead><tr>${s.table.headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map(([label, ...cells]) => `<tr><th scope="row">${esc(label)}</th>${cells.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
    if (s.after) parts.push(p(esc(s.after)));
  }
  parts.push(`<h2 class="${h2}">${esc(st.overview.heading)}</h2>`, p(esc(st.overview.intro)), cards(st.overview.cards));
  if (st.overview.brandsTitle) parts.push(`<h3 class="${c.faqQuestion}">${esc(st.overview.brandsTitle)}</h3>`);
  if (st.overview.brandsText) parts.push(p(esc(st.overview.brandsText)));
  parts.push(`<h2 class="${h2}">Care &amp; Maintenance</h2>`, p(esc(st.care.highlight)));
  for (const sec of st.care.sections) {
    parts.push(`<h3 class="${c.faqQuestion}">${esc(sec.title)}</h3>`);
    parts.push(typeof sec.content === 'string' ? p(esc(sec.content)) : `<ul>${sec.content.map((i) => `<li class="${c.faqAnswer}">${i}</li>`).join('')}</ul>`);
  }
  if (st.care.bottomHighlight) parts.push(p(esc(st.care.bottomHighlight)));
  if (st.cost) {
  parts.push(`<h2 class="${h2}">Cost Guide</h2>`, p(st.cost.intro), cards(st.cost.factors));
  parts.push(`<table><thead><tr>${st.cost.tableHeaders.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${st.cost.tableRows.map((r) => `<tr>${r.cells.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
  if (st.cost.footnote) parts.push(p(esc(st.cost.footnote)));
  parts.push(p(esc(st.cost.highlight)));
  }
  parts.push(`<h2 class="${h2}">Design Inspiration</h2>`, p(esc(st.design.intro)), cards(st.design.cards));
  if (st.design.listTitle) parts.push(`<h3 class="${c.faqQuestion}">${esc(st.design.listTitle)}</h3>`);
  if (st.design.listItems) parts.push(`<ul>${st.design.listItems.map((i) => `<li class="${c.faqAnswer}">${i}</li>`).join('')}</ul>`);
  parts.push(`<h2 class="${h2}">${esc(st.fit.heading)}</h2>`);
  const fitCards = st.fit.sections ? st.fit.sections.flatMap((x) => x.cards) : (st.fit.cards || []);
  for (const fc of fitCards) parts.push(`<h3 class="${c.faqQuestion}">${esc(fc.title)}</h3><ul>${fc.items.map((i) => `<li class="${c.faqAnswer}">${esc(i)}</li>`).join('')}</ul>`);
  parts.push(p(esc(st.fit.highlight)));
  parts.push(`<h2 class="${h2}">Frequently Asked Questions</h2>`);
  for (const f of st.faq) parts.push(`<h3 class="${c.faqQuestion}">${esc(f.question)}</h3><p class="${c.faqAnswer}">${esc(f.answer)}</p>`);
  if (st.local) {
    parts.push(`<h2 class="${h2}">${esc(st.local.heading)}</h2>`);
    for (const para of st.local.paragraphs) parts.push(p(inline(para)));
  }
  parts.push(`<p class="${c.sectionParagraph} ${c.sectionHeadingSpacing}">Bryant / Little Rock: <a href="tel:+15014818117" class="${c.inlineLink}">(501) 481-8117</a> · Rogers / NWA: <a href="tel:+14799009119" class="${c.inlineLink}">(479) 900-9119</a> · <a href="/book" class="${c.inlineLink}">Book a showroom visit</a></p>`);
  parts.push('</article>', '</div>');
  return parts.join('\n      ');
}

// Static, crawlable HTML for /commercial-countertops.
function commercialBodyHtml() {
  const c = cityStyles;
  const k = COMMERCIAL;
  const h2 = `${c.sectionHeading} ${c.sectionHeadingSpacing}`;
  const parts = [`<div class="${c.pageWrap}">`, `<article class="${c.inner}">`];
  parts.push(`<p class="${c.kicker}">${esc(k.kicker)}</p>`, `<h1 class="${c.h1}">${esc(k.h1)}</h1>`, `<p class="${c.heroParagraph}">${esc(k.intro)}</p>`);
  parts.push(`<h2 class="${h2}">${esc(k.projectTypesHeading)}</h2>`);
  for (const t of k.projectTypes) parts.push(`<h3 class="${c.faqQuestion}">${esc(t.title)}</h3><p class="${c.faqAnswer}">${esc(t.desc)}</p>`);
  for (const sec of k.sections) {
    parts.push(`<h2 class="${h2}">${esc(sec.heading)}</h2>`);
    for (const para of sec.paragraphs) parts.push(`<p class="${c.sectionParagraph}">${inline(para)}</p>`);
  }
  parts.push(safetyCalloutHtml());
  parts.push(`<h2 class="${h2}">${esc(k.locationsHeading)}</h2>`, `<p class="${c.sectionParagraph}">${esc(k.locationsIntro)}</p>`);
  for (const l of k.locations) parts.push(`<p class="${c.sectionParagraph}"><strong>${esc(l.name)}</strong> · ${esc(l.address)} · ${esc(l.hours)} · <a href="${l.phoneHref}" class="${c.inlineLink}">${esc(l.phone)}</a> · <a href="${l.areaPath}" class="${c.inlineLink}">About this location</a></p>`);
  parts.push(`<h2 class="${h2}">${esc(k.faqHeading)}</h2>`);
  for (const f of k.faq) parts.push(`<h3 class="${c.faqQuestion}">${esc(f.q)}</h3><p class="${c.faqAnswer}">${esc(f.a)}</p>`);
  parts.push(`<h2 class="${h2}">${esc(k.ctaHeading)}</h2>`, `<p class="${c.sectionParagraph}">${esc(k.ctaText)} <a href="/builders" class="${c.inlineLink}">Contractor form</a> · <a href="/book" class="${c.inlineLink}">Book a showroom visit</a></p>`);
  parts.push('</article>', '</div>');
  return parts.join('\n      ');
}

// Owner-approved safety statement (claims.json), verbatim, once per page.
// Owner-approved workforce statement (static twin of WorkforceCallout.tsx).
function workforceCalloutHtml() {
  const c = cityStyles;
  const links = WORKFORCE_LINKS.map((l) => `<a href="${l.url}" rel="noopener" class="${c.inlineLink}">${esc(l.label)}</a>`).join(' · ');
  return `<aside aria-label="Industry guidance"><p class="${c.sectionParagraph}">${esc(CLAIMS.workforceStatement)} Industry resources: ${links}</p></aside>`;
}

function safetyCalloutHtml(withGuideLink = true) {
  const c = cityStyles;
  const link = withGuideLink ? ` <a href="/knowledge/silica-silicosis-countertop-fabrication" class="${c.inlineLink}">Read our guide to silica, silicosis and countertop fabrication</a>` : '';
  return `<aside aria-label="Shop safety"><p class="${c.sectionParagraph}">${esc(CLAIMS.safetyStatement)}${link}</p></aside>`;
}

// Static, crawlable HTML for the silica guide (section bodies are our own
// trusted HTML from src/data/silicaGuide.ts).
function silicaBodyHtml() {
  const c = cityStyles;
  const g = SILICA;
  const h2 = `${c.sectionHeading} ${c.sectionHeadingSpacing}`;
  const parts = [`<div class="${c.pageWrap}">`, `<article class="${c.inner}">`];
  parts.push(`<p class="${c.kicker}">Knowledge Center</p>`, `<h1 class="${c.h1}">${esc(g.title)}</h1>`);
  if (!SILICA_RELEASED) parts.push(`<p class="${c.sectionParagraph}" role="note"><strong>Draft for review: the sources and safety content on this page have not yet been verified for publication.</strong></p>`);
  else parts.push(`<p class="${c.sectionParagraph}">Sources reviewed ${esc(SILICA_GUIDE_RELEASE.reviewedOn)}</p>`);
  parts.push(`<p class="${c.heroParagraph}">${esc(g.excerpt)}</p>`);
  for (const sec of g.sections) {
    parts.push(`<h2 class="${h2}">${esc(sec.heading)}</h2>`);
    for (const para of sec.body.split('\n\n')) parts.push(`<p class="${c.sectionParagraph}">${para}</p>`);
  }
  parts.push(safetyCalloutHtml(false));
  parts.push(`<h2 class="${h2}">Frequently Asked Questions</h2>`);
  for (const f of g.faq) parts.push(`<h3 class="${c.faqQuestion}">${esc(f.q)}</h3><p class="${c.faqAnswer}">${esc(f.a)}</p>`);
  parts.push(`<h2 class="${h2}">Sources</h2>`, `<ul>${SILICA_GUIDE_SOURCES.map((s) => `<li class="${c.sectionParagraph}"><a href="${s.url}" class="${c.inlineLink}">${esc(s.title)}</a> (${esc(s.publisher)})</li>`).join('')}</ul>`);
  parts.push(`<h2 class="${h2}">Related guides</h2>`, `<p class="${c.sectionParagraph}">${g.relatedLinks.map((l) => `<a href="${l.href}" class="${c.inlineLink}">${esc(l.title)}</a>`).join(' · ')}</p>`);
  parts.push('</article>', '</div>');
  return parts.join('\n      ');
}

// Static, crawlable HTML for the text-only service pages.
function serviceBodyHtml(sp) {
  const c = cityStyles;
  const h2 = `${c.sectionHeading} ${c.sectionHeadingSpacing}`;
  const parts = [`<div class="${c.pageWrap}">`, `<article class="${c.inner}">`];
  parts.push(`<p class="${c.kicker}">${esc(sp.kicker)}</p>`, `<h1 class="${c.h1}">${esc(sp.h1)}</h1>`, `<p class="${c.heroParagraph}">${esc(sp.intro)}</p>`);
  parts.push(`<h2 class="${h2}">${esc(sp.cardsHeading)}</h2>`);
  for (const t of sp.cards) parts.push(`<h3 class="${c.faqQuestion}">${esc(t.title)}</h3><p class="${c.faqAnswer}">${esc(t.desc)}</p>`);
  if (sp.cardsNote) parts.push(`<p class="${c.sectionParagraph}">${esc(sp.cardsNote)}</p>`);
  for (const sec of sp.sections) {
    parts.push(`<h2 class="${h2}">${esc(sec.heading)}</h2>`);
    for (const para of sec.paragraphs) parts.push(`<p class="${c.sectionParagraph}">${inline(para)}</p>`);
  }
  parts.push(`<h2 class="${h2}">${esc(sp.locationsHeading)}</h2>`, `<p class="${c.sectionParagraph}">${esc(sp.locationsIntro)}</p>`);
  for (const l of SERVICE_LOCATIONS) parts.push(`<p class="${c.sectionParagraph}"><strong>${esc(l.name)}</strong> · ${esc(l.address)} · ${esc(l.hours)} · <a href="${l.phoneHref}" class="${c.inlineLink}">${esc(l.phone)}</a> · <a href="${l.areaPath}" class="${c.inlineLink}">About this location</a></p>`);
  parts.push(`<h2 class="${h2}">${esc(sp.faqHeading)}</h2>`);
  for (const f of sp.faq) parts.push(`<h3 class="${c.faqQuestion}">${esc(f.q)}</h3><p class="${c.faqAnswer}">${esc(f.a)}</p>`);
  const ctas = [sp.ctaPrimary, sp.ctaSecondary].filter(Boolean).map((x) => `<a href="${x.href}" class="${c.inlineLink}">${esc(x.label)}</a>`).join(' · ');
  parts.push(`<h2 class="${h2}">${esc(sp.ctaHeading)}</h2>`, `<p class="${c.sectionParagraph}">${esc(sp.ctaText)} ${ctas}</p>`, `<p class="${c.sectionParagraph}">${inline(sp.ctaFootnote)}</p>`);
  parts.push('</article>', '</div>');
  return parts.join('\n      ');
}

function render(route) {
  let html = template;

  // Replace <title>
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${esc(route.title)}</title>`
  );

  // Replace homepage meta description with route-specific one
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${esc(route.description)}">`
  );

  // Replace homepage canonical
  html = html.replace(
    /<link rel="canonical" href="[^"]*" ?\/?>/,
    `<link rel="canonical" href="${ORIGIN + route.path}">`
  );

  // Replace homepage OG tags
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${esc(route.title)}">`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${esc(route.description)}">`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*" ?\/?>/,
    `<meta property="og:url" content="${ORIGIN + route.path}">`
  );
  const image = resolveImage(route);
  html = html.replace(
    /<meta property="og:image" content="[^"]*">/,
    `<meta property="og:image" content="${image}">`
  );

  // Replace Twitter tags
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${esc(route.title)}">`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${esc(route.description)}">`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*">/,
    `<meta name="twitter:image" content="${image}">`
  );

  // Inject BreadcrumbList schema before </head>
  if (route.breadcrumbs) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: route.breadcrumbs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: b.name,
        item: ORIGIN + b.path,
      })),
    };
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json">${JSON.stringify(schema)}</script>\n  </head>`
    );
  }

  // City pages: inject FAQPage JSON-LD + static crawlable body content.
  const citySlug = route.path.startsWith('/areas/') ? route.path.slice('/areas/'.length) : null;
  const city = citySlug ? cityPages[citySlug] : null;
  if (city) {
    html = html.replace(
      /<meta name="geo\.placename" content="[^"]*"\s*\/?>/,
      `<meta name="geo.placename" content="${esc(city.cityName)}, Arkansas">`
    );
    // City pages do not use the homepage video poster. Preload the city's first
    // big photo in its place.
    const lead = getHeroPhotos(city.slug)[0];
    if (lead) {
      const poster = /<link rel="preload" as="image" href="\/video\/cw-hero-poster\.webp"[^>]*>/;
      if (!poster.test(html)) throw new Error('prerender: homepage poster preload not found; update the city photo preload');
      html = html.replace(poster, `<link rel="preload" as="image" href="${lead.src}" imagesrcset="${lead.srcSet}" imagesizes="${cityStyles.heroPhotoSizes}" fetchpriority="high">`);
    }
    if (city.region === 'nwa') {
      html = html.replace(
        /<meta name="geo\.position" content="[^"]*"\s*\/?>/,
        '<meta name="geo.position" content="36.3320;-94.1185">'
      );
      html = html.replace(
        /<meta name="ICBM" content="[^"]*"\s*\/?>/,
        '<meta name="ICBM" content="36.3320, -94.1185">'
      );
    }
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: city.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: plain(item.a) },
      })),
    };
    // The id lets CityPageLayout remove this copy before injecting its own
    // client-side FAQPage schema, so rendering crawlers never see two.
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json" id="city-faq-schema-ssr">${JSON.stringify(faqSchema)}</script>\n  </head>`
    );
    html = html.replace(
      /<div id="root">\s*<\/div>/,
      `<div id="root">\n      ${cityBodyHtml(city)}\n    </div>`
    );
  }

  const stoneSlug = route.path.startsWith('/stones/') ? route.path.slice('/stones/'.length) : null;
  const stone = stoneSlug ? stonePages[stoneSlug] : null;
  if (stone) {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: stone.faq.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    };
    // StonePageLayout removes this id before injecting its own copy.
    html = html.replace('</head>', `    <script type="application/ld+json" id="faq-schema-ssr">${JSON.stringify(faqSchema)}</script>\n  </head>`);
    html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">\n      ${stoneBodyHtml(stone)}\n    </div>`);
  }

  if (route.path === COMMERCIAL_PATH) {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: COMMERCIAL.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    };
    const svcSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Commercial Countertop Fabrication and Installation',
      serviceType: 'Commercial Stone Countertop Fabrication and Installation',
      url: ORIGIN + COMMERCIAL_PATH,
      provider: [{ '@id': `${ORIGIN}/#rogers` }, { '@id': `${ORIGIN}/#bryant` }],
      areaServed: { '@type': 'State', name: 'Arkansas' },
      description: COMMERCIAL.intro,
    };
    // CommercialCountertops.tsx removes these ids before injecting its own.
    html = html.replace('</head>', `    <script type="application/ld+json" id="commercial-faq-schema-ssr">${JSON.stringify(faqSchema)}</script>\n    <script type="application/ld+json" id="commercial-service-schema-ssr">${JSON.stringify(svcSchema)}</script>\n  </head>`);
    html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">\n      ${commercialBodyHtml()}\n    </div>`);
  }

  if (route.path === SILICA_GUIDE_PATH) {
    const g = SILICA;
    const schema = [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.metaDescription,
        datePublished: g.publishDate,
        dateModified: g.updatedDate || g.publishDate,
        author: { '@type': 'Organization', name: 'Countertop World', url: `${ORIGIN}/` },
        publisher: { '@type': 'Organization', name: 'Countertop World', url: `${ORIGIN}/` },
        mainEntityOfPage: ORIGIN + SILICA_GUIDE_PATH,
        citation: SILICA_GUIDE_SOURCES.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url, publisher: s.publisher })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ];
    // KnowledgePage.tsx removes these ids before adding its own copies.
    const robots = SILICA_RELEASED ? '' : '    <meta name="robots" content="noindex, follow" id="knowledge-robots-ssr">\n';
    html = html.replace('</head>', `${robots}    <script type="application/ld+json" id="knowledge-schema-ssr">${JSON.stringify(schema)}</script>\n  </head>`);
    html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">\n      ${silicaBodyHtml()}\n    </div>`);
  }

  if (KNOWLEDGE_PATHS.has(route.path)) {
    // Function replacement: guide text contains "$" prices.
    html = html.replace(/<div id="root">\s*<\/div>/, () => `<div id="root">${renderKnowledge(route.path)}</div>`);
  }

  const sp = SERVICE_PAGES[route.path];
  if (sp) {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: sp.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    };
    const svcSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: sp.schema.name,
      serviceType: sp.schema.serviceType,
      url: ORIGIN + sp.path,
      provider: [{ '@id': `${ORIGIN}/#rogers` }, { '@id': `${ORIGIN}/#bryant` }],
      areaServed: { '@type': 'State', name: 'Arkansas' },
      description: sp.intro,
    };
    // ServicePageLayout removes these ids before injecting its own copies.
    html = html.replace('</head>', `    <script type="application/ld+json" id="${sp.idPrefix}-faq-schema-ssr">${JSON.stringify(faqSchema)}</script>\n    <script type="application/ld+json" id="${sp.idPrefix}-service-schema-ssr">${JSON.stringify(svcSchema)}</script>\n  </head>`);
    html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">\n      ${serviceBodyHtml(sp)}\n    </div>`);
  }

  const landing = LANDING_PAGES.find((page) => page.path === route.path);
  if (landing) {
    // AdLandingLayout.tsx removes this id before adding its own copy.
    html = html.replace('</head>', '    <meta name="robots" content="noindex, follow" id="landing-robots-ssr">\n  </head>');
    // The homepage video poster is not on this page.
    html = html.replace(/<link rel="preload" as="image" href="\/video\/cw-hero-poster\.webp"[^>]*>/, '');
    html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">\n      ${landingBodyHtml(landing)}\n    </div>`);
  }

  if (route.path === '/areas') {
    html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">\n      ${areasBodyHtml()}\n    </div>`);
  }

  if (route.path === '/builders') {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: BUILDERS.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    };
    // Builders.tsx removes this id before injecting its own copy.
    html = html.replace(
      '</head>',
      `    <script type="application/ld+json" id="builders-faq-schema-ssr">${JSON.stringify(faqSchema)}</script>\n  </head>`
    );
    html = html.replace(/<div id="root">\s*<\/div>/, `<div id="root">\n      ${buildersBodyHtml()}\n    </div>`);
  }

  return html;
}

let count = 0;
for (const route of routes) {
  const html = render(route);
  const dir = join(DIST, route.path.slice(1));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  count++;
}

console.log(`Prerendered ${count} routes.`);

// Homepage: the same shell, with the page's own text inside it. 404.html is what
// Vercel serves, with status 404, for any address that has no page.
const { renderAppPages } = await import('./render-app-pages.mjs');
const appPages = await renderAppPages(DIST);
const fillRoot = (html, body) => {
  if (!/<div id="root">\s*<\/div>/.test(html)) throw new Error('prerender: empty #root not found in the shell');
  return html.replace(/<div id="root">\s*<\/div>/, () => `<div id="root">${body}</div>`);
};
writeFileSync(join(DIST, 'index.html'), fillRoot(template, appPages.home).replace(
  '</head>',
  // Sections fade in with JavaScript. Show them when it is off.
  '    <noscript><style>.reveal{opacity:1!important;transform:none!important}</style></noscript>\n  </head>',
));
writeFileSync(join(DIST, '404.html'), fillRoot(template, appPages.notFound)
  .replace(/<title>[^<]*<\/title>/, '<title>Page not found | Countertop World</title>')
  .replace(/\s*<link rel="canonical"[^>]*>/, '')
  .replace(/\s*<meta property="og:url"[^>]*>/, '')
  .replace(/\s*<link rel="preload" as="image" href="\/video\/cw-hero-poster\.webp"[^>]*>/, '')
  // NotFound in App.tsx removes this id before adding its own copy.
  .replace('</head>', '    <meta name="robots" content="noindex, follow" id="not-found-robots-ssr">\n  </head>'));
console.log('Wrote the homepage text and 404.html.');
