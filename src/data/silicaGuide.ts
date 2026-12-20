// Knowledge Center guide: /knowledge/silica-silicosis-countertop-fabrication
//
// Added 2026-12-20. A concise, general educational guide based on public
// OSHA and NIOSH sources. Shared by src/data/knowledgePages.ts (React page)
// and scripts/prerender.mjs (static head, schema and body), so it must stay
// dependency-free (the type import below is erased at build time).
//
// RELEASE GATE. The page ships as a noindex draft, out of the sitemap, with
// a visible draft notice, until a person who has read every source in full
// confirms each source-dependent statement (docs/release-gates/silica-guide.md,
// "Source verification table") and the owner approves the safety content. Then set
// both flags to true, set `reviewedOn` to the actual review date, and add the
// URL to public/sitemap.xml (npm run check:release verifies all of this).
// Never enter a date on which nobody reviewed the sources, and never name a
// reviewer who did not review them.
//
// Content rules (do not loosen without review):
//   - General information only: no medical advice, no health guarantees.
//   - Nothing company-specific about safety in the guide text: no air-testing
//     results, exposure levels, "no cases", certifications, specific
//     protective programs, or comparisons with anyone else. The only company
//     statement is the owner-approved callout (claims.json safetyStatement),
//     rendered verbatim by the page layout, never paraphrased here.
//   - No material is described as free of crystalline silica or dust risk;
//     "silica-free"/"zero" only as something to verify on the SDS.
//   - No manufacturer product claims, search-volume figures or scare tactics.

import type { KnowledgePage } from './knowledgePages';

export const SILICA_GUIDE_SLUG = 'silica-silicosis-countertop-fabrication';
export const SILICA_GUIDE_PATH = `/knowledge/${SILICA_GUIDE_SLUG}`;

export const SILICA_GUIDE_RELEASE = {
  sourcesVerified: false,
  safetyReviewApproved: false,
  reviewedOn: '', // YYYY-MM-DD of the actual source review; empty until then
};

export function silicaGuideReleased(): boolean {
  return SILICA_GUIDE_RELEASE.sourcesVerified && SILICA_GUIDE_RELEASE.safetyReviewApproved && /^\d{4}-\d{2}-\d{2}$/.test(SILICA_GUIDE_RELEASE.reviewedOn);
}

export type GuideSource = { title: string; publisher: string; url: string };

const NIOSH_BULLETIN = 'https://www.cdc.gov/niosh/bulletin/2026/engineered-stone-cos.html';
const HAZARD_ALERT = 'https://www.cdc.gov/niosh/docs/2026-101/pdfs/2026-101.pdf';
const OSHA_SILICA = 'https://www.osha.gov/silica-crystalline';
const OSHA_1910 = 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.1053';
const OSHA_1926 = 'https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.1153';

export const SILICA_GUIDE_SOURCES: GuideSource[] = [
  { title: 'Engineered stone and crystalline silica, 2026 bulletin', publisher: 'CDC / NIOSH', url: NIOSH_BULLETIN },
  { title: 'Hazard alert on engineered stone fabrication and installation (NIOSH publication 2026-101, PDF)', publisher: 'OSHA and NIOSH', url: HAZARD_ALERT },
  { title: 'Silica, Crystalline', publisher: 'OSHA', url: OSHA_SILICA },
  { title: '29 CFR 1910.1053, respirable crystalline silica (general industry)', publisher: 'OSHA', url: OSHA_1910 },
  { title: '29 CFR 1926.1153, respirable crystalline silica (construction)', publisher: 'OSHA', url: OSHA_1926 },
];

// Ordinary hyperlinks, underlined so they are distinguishable from body text.
const a = (href: string, text: string) =>
  `<a href="${href}" class="text-stone-gold hover:text-stone-gold-light underline underline-offset-4 decoration-stone-gold/40 transition-colors">${text}</a>`;

export const silicaGuide: KnowledgePage = {
  slug: SILICA_GUIDE_SLUG,
  title: 'Silica, Silicosis and Countertop Fabrication: What to Know',
  metaTitle: 'Silica, Silicosis & Countertops: What to Know | Countertop World',
  metaDescription:
    'A plain-language guide to respirable crystalline silica, silicosis, and countertop fabrication, based on public OSHA and NIOSH information.',
  publishDate: '2026-12-20',
  updatedDate: '2026-12-20',
  readTime: '6 min read',
  excerpt:
    'Crystalline silica is a mineral found in many countertop materials. Cutting, grinding, and polishing them creates fine dust that can cause silicosis, a serious and irreversible lung disease. This guide summarizes public OSHA and NIOSH information. It is general information, not medical or legal advice.',
  category: 'cluster',
  pillarSlug: 'countertop-fabrication-process',
  tags: ['Safety', 'Fabrication', 'Materials'],
  sections: [
    {
      heading: 'Crystalline silica and silicosis',
      body: `Crystalline silica, most commonly quartz, is found in many countertop materials, including engineered quartz, many natural stones, and porcelain. The hazard is <strong>respirable crystalline silica</strong>: dust fine enough to reach deep into the lungs.\n\nBreathing that dust can cause silicosis, scarring of the lungs that cannot be reversed and has no cure. ${a(OSHA_SILICA, 'OSHA')} also links silica exposure to lung cancer, chronic obstructive pulmonary disease, and kidney disease. OSHA and NIOSH have published guidance on silica exposure in countertop and engineered stone fabrication and installation: the ${a(NIOSH_BULLETIN, 'CDC/NIOSH 2026 bulletin')} and the ${a(HAZARD_ALERT, 'OSHA and NIOSH hazard alert (PDF)')}.\n\nIf you have questions about your own health or past exposure, talk with a doctor.`,
    },
    {
      heading: 'When dust is created',
      body: `<strong>Fabrication and installation.</strong> Sawing slabs, cutting sink and cooktop openings, shaping and polishing edges, grinding seams, and on-site cutting or drilling all create dust. That is why the agencies' guidance is directed at workers and their employers.\n\n<strong>Later disturbance.</strong> Modifying, repairing, or removing a countertop can create dust again and should be done with appropriate dust controls.\n\n<strong>Finished countertops in ordinary use.</strong> Cooking, cleaning, and everyday use do not cut, grind, drill, or sand the surface, which are the kinds of work that create respirable dust. This is not a guarantee about any product; any plan to cut, drill, or remove a countertop should be treated as dust-generating work.`,
    },
    {
      heading: 'Materials vary, so check the safety data sheet',
      body: `Crystalline silica content varies by material, by manufacturer, and sometimes by product line or color. Traditional engineered quartz is made mostly of crushed quartz, so many products are high in crystalline silica. Natural stones vary: ${a('/stones/quartzite', 'quartzite')} and many ${a('/stones/natural-granite', 'granites')} contain substantial quartz, while ${a('/stones/marble', 'marble')} is generally lower but not guaranteed to be free of it. ${a('/stones/porcelain', 'Porcelain')} can contain crystalline silica, and ${a('/solid-surface-countertops', 'solid surface')} formulations vary.\n\nThe reliable source for a specific product is its safety data sheet (SDS). Section 3 lists hazardous ingredients, such as crystalline silica, usually as a percentage range. An ingredient below the disclosure threshold may not be listed, so check the manufacturer's documentation too. Section 8 covers exposure controls and protection. Some manufacturers now market reduced-crystalline-silica products. Reduced is not none: those products still create hazardous dust when cut and ground. Treat "silica-free" or similar claims as meaningful only when the SDS and the manufacturer's own definition support them.`,
    },
    {
      heading: 'How OSHA and NIOSH say exposure should be controlled',
      body: `OSHA's respirable crystalline silica standards, ${a(OSHA_1910, '29 CFR 1910.1053')} for general industry and ${a(OSHA_1926, '29 CFR 1926.1153')} for construction, set a permissible exposure limit of 50 micrograms per cubic meter of air and an action level of 25 micrograms per cubic meter, both averaged over an eight-hour day. Which requirements apply depends on the work and where it happens. In general, they address:\n\n<strong>Wet methods and local exhaust ventilation</strong> that suppress or capture dust at the source. <strong>Exposure assessment</strong>, including air monitoring. <strong>Respiratory protection</strong> where other controls are not enough. <strong>Housekeeping</strong> that avoids dry sweeping and compressed air. <strong>A written exposure control plan and worker training</strong>, plus <strong>medical surveillance</strong> for workers whose exposure or respirator use meets the standard's thresholds.\n\nNIOSH guidance also recommends considering lower-silica materials where feasible, in addition to, not instead of, dust controls.\n\nThis is a general summary of public guidance and requirements, not a description of any particular shop's practices.`,
    },
    {
      heading: 'Questions to ask about a material',
      body: `Ask for the exact product (brand, line, and color), its current SDS, and how the manufacturer defines any low- or reduced-silica claim. If reduced crystalline silica content matters to your project, ask Countertop World which documented options we can quote and whether they are available; we cannot guarantee a particular product or color. ${a('/book', 'Book a showroom visit')}, use the ${a('/builders#builder-contact', 'contractor form')}, or call Rogers at (479) 900-9119 or Bryant at (501) 481-8117.`,
    },
  ],
  faq: [
    { q: 'What is silicosis?', a: 'Silicosis is scarring of the lungs caused by breathing respirable crystalline silica dust. It is a serious occupational disease: the damage cannot be reversed and there is no cure. If you have questions about your own health or exposure, talk with a doctor.' },
    { q: 'Are quartz countertops safe to have in my home?', a: 'OSHA and NIOSH guidance on engineered stone is about workers breathing dust created when slabs are cut, ground, and polished. Everyday use of a finished countertop does not cut or grind the surface. If a countertop is later modified or removed, that work can create dust again and should be done with appropriate controls. This is general information, not a health guarantee or medical advice.' },
    { q: 'Are there silica-free countertops?', a: 'Some manufacturers market products as low, reduced, or free of crystalline silica. Check how the manufacturer defines the claim and what the safety data sheet lists. Natural stone, porcelain, and solid surface are not automatically free of crystalline silica, and cutting any countertop material creates dust.' },
    { q: 'Do reduced-silica materials still need dust controls?', a: 'Yes. Reduced-crystalline-silica products still create hazardous dust when they are cut and ground, so wet methods, dust capture, and the other controls OSHA and NIOSH describe are still recommended.' },
  ],
  relatedLinks: [
    { title: 'Countertop Fabrication Process Explained', href: '/knowledge/countertop-fabrication-process' },
    { title: 'Countertop Materials Compared', href: '/knowledge/stone-types-compared' },
    { title: 'Engineered Quartz Countertops', href: '/stones/engineered-quartz' },
    { title: 'Solid Surface Countertops', href: '/solid-surface-countertops' },
  ],
};
