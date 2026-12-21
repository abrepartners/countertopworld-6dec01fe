// Commercial countertop fabrication page (/commercial-countertops), shared by:
//   1. src/pages/CommercialCountertops.tsx — the hydrated React page.
//   2. scripts/prerender.mjs — static head + body HTML for non-JS crawlers.
//
// Added 2026-12-20. Every capability below restates something already public
// on the site (Little Rock + Rogers city pages, Builders, Designers):
//   - project types: cityPages.ts Little Rock FAQ ("multi-family housing,
//     fitness centers, medical offices, restaurants, and retail spaces") and
//     Designers.tsx ("commercial kitchens, reception desks, bar tops,
//     restaurant surfaces, and hotel vanities")
//   - dedicated scheduling + single point of contact: Designers.tsx FAQ
//   - phased delivery / sequenced against your timeline: Little Rock copy
//   - reserved slab lots + digital vein matching: Builders FAQ
//   - certifications and associations: city pages
// No company-specific safety-program claims here; the section links to the
// general silica guide.
// Deliberately NOT stated: inventory counts, turnaround times, prices,
// response-time promises, or "no subcontractors". Keep it that way unless
// the claim is approved in src/data/claims.json first.
// Must stay dependency-free (prerender imports it via esbuild transform).

export const COMMERCIAL_PATH = '/commercial-countertops';

export const commercialContent = {
  metaTitle: 'Commercial Countertop Fabrication in Arkansas | Countertop World',
  metaDescription:
    'Commercial countertop fabrication and installation for general contractors in Arkansas. Multifamily, medical, restaurant, retail, and hospitality work from our Rogers and Bryant shops.',
  kicker: 'Commercial & General Contractors',
  h1: 'Commercial countertop fabrication for Arkansas general contractors',
  intro:
    'Countertop World fabricates and installs stone, quartz, and porcelain countertops for commercial projects from two Arkansas shops, in Rogers and Bryant. We work with general contractors, developers, and design teams on multifamily, medical, restaurant, retail, and hospitality spaces.',

  projectTypesHeading: 'Commercial project types we fabricate',
  projectTypes: [
    { title: 'Multifamily housing', desc: 'Apartments, townhomes, and condos, with phased delivery to match your construction schedule.' },
    { title: 'Medical offices', desc: 'Countertops for medical office build-outs.' },
    { title: 'Restaurants and bars', desc: 'Restaurant surfaces and bar tops.' },
    { title: 'Commercial kitchens', desc: 'Countertops for commercial kitchen spaces.' },
    { title: 'Retail and fitness centers', desc: 'Countertops for retail spaces and fitness centers.' },
    { title: 'Hospitality', desc: 'Hotel vanities and reception desks.' },
  ],

  sections: [
    {
      heading: 'How a commercial project runs',
      paragraphs: [
        'Commercial projects get dedicated scheduling and a single point of contact. Multi-unit and phased projects are quoted and sequenced against your construction schedule, and deliveries can be phased to match it.',
        'Our technicians digitally template on site once cabinets or millwork are set, so tops are cut to the space as built. Fabrication happens on CNC equipment in our own shop, and our crews install. The [fabrication process guide](/knowledge/countertop-fabrication-process) walks through each step.',
        'For work that has to match across units, we reserve slab lots to keep color consistent and digitize veining patterns to line up seams and waterfall edges. [Engineered quartz](/stones/engineered-quartz) is the most consistent option slab to slab; [porcelain](/stones/porcelain) is a common choice for high-traffic commercial surfaces.',
      ],
    },
    {
      heading: 'Materials and specified brands',
      paragraphs: [
        'We fabricate [engineered quartz](/stones/engineered-quartz), [granite](/stones/natural-granite), [quartzite](/stones/quartzite), [marble](/stones/marble), [porcelain](/stones/porcelain), and [soapstone and onyx](/stones/soapstone-onyx). Send the specification sheet with your bid request, or bring the design team to either showroom to select slabs in person.',
        'We hold manufacturer certifications from Cambria, Caesarstone, Silestone, Dekton, Neolith, and Lapitec. When a project specifies one of those brands by name, certified fabrication is what keeps the manufacturer warranty intact.',
        'We also fabricate [solid surface countertops](/solid-surface-countertops); send the specification sheet and we will confirm the options. Specifying a reduced-crystalline-silica product? Include the product name and its safety data sheet, and see our guide to [silica, silicosis and countertop fabrication](/knowledge/silica-silicosis-countertop-fabrication).',
      ],
    },
    {
      heading: 'Safety and industry memberships',
      paragraphs: [
        'Fabricating stone, quartz, and porcelain creates respirable crystalline silica dust, which OSHA regulates. Our guide to [silica, silicosis and countertop fabrication](/knowledge/silica-silicosis-countertop-fabrication) explains the hazard and how OSHA and NIOSH say it should be controlled.',
        'We are members of the Northwest Arkansas Home Builders Association and the Home Builders Association of Greater Little Rock, a CBUSA vendor, and BBB Accredited.',
      ],
    },
  ],

  locationsHeading: 'Two shops for Northwest and Central Arkansas',
  locationsIntro:
    'Our Rogers shop covers Northwest Arkansas and our Bryant shop covers Central Arkansas, each with its own install crews.',
  locations: [
    { name: 'Rogers — Northwest Arkansas', address: '1706 W Commerce Dr, Rogers, AR 72756', phone: '(479) 900-9119', phoneHref: 'tel:+14799009119', hours: 'Mon–Fri 8am–5pm', areaPath: '/areas/rogers' },
    { name: 'Bryant — Central Arkansas', address: '26096 Interstate 30, Bryant, AR 72022', phone: '(501) 481-8117', phoneHref: 'tel:+15014818117', hours: 'Mon–Fri 8am–5pm · Saturday 9 to 1, luxury appointments only', areaPath: '/areas/bryant' },
  ],

  faqHeading: 'Commercial countertop questions',
  faq: [
    { q: 'Do you work directly with general contractors?', a: 'Yes. We fabricate and install countertops for general contractors, developers, and design teams. Commercial projects get dedicated scheduling and a single point of contact.' },
    { q: 'Can you phase countertop delivery on a multi-unit or multi-floor project?', a: 'Yes. Multi-unit and phased projects are quoted and sequenced against your construction schedule, and deliveries can be phased to match it.' },
    { q: 'Can countertops match across every unit?', a: 'Yes. For multi-unit projects we reserve slab lots to keep color consistent across units, and we digitize veining patterns to match seams and waterfall edges.' },
    { q: 'Which brands are you certified to fabricate?', a: 'We hold manufacturer certifications from Cambria, Caesarstone, Silestone, Dekton, Neolith, and Lapitec. Certified fabrication keeps the manufacturer warranty intact when a project specifies one of those brands.' },
    { q: 'What parts of Arkansas do you cover for commercial work?', a: 'We work across Arkansas from two shops: Rogers for Northwest Arkansas and Bryant for Central Arkansas, each with its own install crews.' },
    { q: 'How do we request a commercial bid?', a: 'Send your project scope and specifications through the contractor form on our builders page, or call Rogers at (479) 900-9119 or Bryant at (501) 481-8117.' },
  ],

  ctaHeading: 'Request a commercial bid',
  ctaText: 'Send your scope, drawings, and specifications through the contractor form, or call the shop nearest your project.',
  ctaFormHref: '/builders#builder-contact',
};
