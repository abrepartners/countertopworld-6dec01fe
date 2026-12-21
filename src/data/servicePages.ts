// Service landing page(s) rendered by one layout (src/components/ServicePageLayout.tsx)
// and one prerender path (scripts/prerender.mjs):
//   /solid-surface-countertops — solid surface fabrication
//
// Solid surface fabrication is an owner-approved service. Template /
// fabrication / installation is the existing business.
// Material facts about solid surface are general, not CTW project claims.
// Deliberately NOT stated: brands, prices, certifications for solid
// surface, or turnaround.
// Keep it that way unless the claim is approved in src/data/claims.json.
// No images: these pages are text-only by design.
// Must stay dependency-free (prerender imports it via esbuild transform), so
// the location block is repeated here rather than imported.

export type ServicePage = {
  path: string;
  idPrefix: string;
  breadcrumbName: string;
  metaTitle: string;
  metaDescription: string;
  ogImage: string;
  kicker: string;
  h1: string;
  intro: string;
  schema: { name: string; serviceType: string };
  nav: { label: string; href: string };
  cardsHeading: string;
  cardsNote?: string;
  cards: { title: string; desc: string }[];
  sections: { heading: string; paragraphs: string[] }[];
  locationsHeading: string;
  locationsIntro: string;
  faqHeading: string;
  faq: { q: string; a: string }[];
  ctaHeading: string;
  ctaText: string;
  ctaPrimary: { label: string; href: string };
  ctaSecondary?: { label: string; href: string };
  ctaFootnote: string;
};

export const SOLID_SURFACE_PATH = '/solid-surface-countertops';

// Existing brand card (no new image). Swap for a dedicated text card only if
// the owner approves adding one.
const SHARED_OG = 'https://countertopworldar.com/og/home.png';

export const SERVICE_LOCATIONS = [
  { name: 'Rogers — Northwest Arkansas', address: '1706 W Commerce Dr, Rogers, AR 72756', phone: '(479) 900-9119', phoneHref: 'tel:+14799009119', hours: 'Mon–Fri 8am–5pm', areaPath: '/areas/rogers' },
  { name: 'Bryant — Central Arkansas', address: '26096 Interstate 30, Bryant, AR 72022', phone: '(501) 481-8117', phoneHref: 'tel:+15014818117', hours: 'Mon–Fri 8am–5pm · Saturday 9 to 1, luxury appointments only', areaPath: '/areas/bryant' },
];

const solidSurface: ServicePage = {
  path: SOLID_SURFACE_PATH,
  idPrefix: 'solid-surface',
  breadcrumbName: 'Solid Surface Countertops',
  metaTitle: 'Solid Surface Countertops & Fabrication in Arkansas | Countertop World',
  metaDescription:
    'Solid surface countertop fabrication and installation from our Rogers and Bryant, Arkansas locations, for homes, builders, and commercial projects.',
  ogImage: SHARED_OG,
  kicker: 'Solid Surface',
  h1: 'Solid surface countertops, fabricated in Arkansas',
  intro:
    'Countertop World fabricates and installs solid surface countertops alongside our granite, quartz, and natural stone work, from two Arkansas locations in Rogers and Bryant. We work with homeowners, builders, and general contractors on residential and commercial projects.',
  schema: { name: 'Solid Surface Countertop Fabrication and Installation', serviceType: 'Solid Surface Countertop Fabrication' },
  nav: { label: 'Book a visit', href: '/book' },

  cardsHeading: 'Where solid surface is commonly used',
  cardsNote: 'These are common uses for the material. Tell us about your project and we will talk through whether solid surface is the right fit.',
  cards: [
    { title: 'Medical and healthcare spaces', desc: 'A non-porous surface with inconspicuous seams, often specified where counters are cleaned frequently.' },
    { title: 'Offices and reception desks', desc: 'Reception counters, break rooms, and work surfaces.' },
    { title: 'Schools and public buildings', desc: 'Restroom vanities and counters in high-use shared spaces.' },
    { title: 'Restaurant and retail counters', desc: 'Front-of-house and service counters.' },
    { title: 'Bathroom vanities', desc: 'Residential baths and hospitality vanities.' },
    { title: 'Kitchens and laundry rooms', desc: 'Everyday residential counters where a uniform, repairable surface is the priority.' },
  ],

  sections: [
    {
      heading: 'What solid surface is',
      paragraphs: [
        'Solid surface is a manufactured countertop material made from acrylic or polyester resins and mineral fillers. It is non-porous, so it does not need sealing, and the color runs through the full thickness of the material.',
        'Because it is the same material all the way through, pieces can be joined with seams that are hard to see, and light scratches can usually be sanded and refinished instead of replaced.',
        'Formulations vary by manufacturer, so check the product safety data sheet rather than assuming what a product contains. Cutting and sanding any countertop material creates dust; our guide to [silica, silicosis and countertop fabrication](/knowledge/silica-silicosis-countertop-fabrication) explains why that matters.',
      ],
    },
    {
      heading: 'Solid surface compared with quartz and granite',
      paragraphs: [
        'Solid surface is softer and less heat resistant than [engineered quartz](/stones/engineered-quartz) or [granite](/stones/natural-granite). Use trivets under hot cookware and cutting boards for knife work. In exchange, it offers a uniform look, inconspicuous seams, and repairability.',
        'If hardness and heat tolerance matter most, compare stone options in the [stone types compared](/knowledge/stone-types-compared) guide and [granite vs. quartz](/blog/granite-vs-quartz-countertops-arkansas). We fabricate all of them, so we can help you weigh solid surface against quartz or granite for the same space.',
      ],
    },
    {
      heading: 'Solid surface for commercial projects',
      paragraphs: [
        'General contractors can send solid surface specifications with the rest of a countertop bid. See [commercial countertop fabrication](/commercial-countertops) for how commercial projects are scheduled, and the [builder and contractor program](/builders) for residential builders and remodelers.',
        'Color and product options vary by manufacturer. Send the specification sheet with your bid request, and we will confirm what is available for your project.',
      ],
    },
    {
      heading: 'How a solid surface project works',
      paragraphs: [
        'We template, fabricate, and install solid surface countertops. Start with a [showroom visit](/book) or a call to the location nearest you, and bring cabinet drawings, rough dimensions, or photos of the space if you have them.',
        'In Northwest Arkansas, work runs through our [Rogers location](/areas/rogers). In Central Arkansas, it runs through [Bryant](/areas/bryant).',
      ],
    },
  ],

  locationsHeading: 'Two Arkansas locations',
  locationsIntro: 'Our Rogers location serves Northwest Arkansas and our Bryant location serves Central Arkansas.',

  faqHeading: 'Solid surface questions',
  faq: [
    { q: 'Do you fabricate solid surface countertops?', a: 'Yes. Countertop World fabricates and installs solid surface countertops from our Rogers and Bryant, Arkansas locations, alongside granite, quartz, and other stone.' },
    { q: 'Is solid surface the same as quartz?', a: 'No. Engineered quartz is made mostly of ground natural quartz bound with resin. Solid surface is made of acrylic or polyester resins with mineral fillers. Quartz is harder and more heat and scratch resistant; solid surface is easier to repair, and its seams can be made less visible.' },
    { q: 'Does solid surface need to be sealed?', a: 'No. Solid surface is non-porous, so it does not need sealing. Clean it with mild soap and water or a non-abrasive cleaner.' },
    { q: 'Can solid surface handle hot pans?', a: 'Solid surface is less heat resistant than stone and quartz. Use trivets or hot pads under hot cookware.' },
    { q: 'Can scratches in solid surface be repaired?', a: 'Usually, yes. Because the color runs through the full thickness, light scratches can typically be sanded and refinished.' },
    { q: 'Do you handle solid surface on commercial projects?', a: 'Yes. General contractors can send solid surface specifications through the contractor form on our builders page, or call Rogers at (479) 900-9119 or Bryant at (501) 481-8117.' },
  ],

  ctaHeading: 'Talk with us about solid surface',
  ctaText: 'Book a showroom visit or call the location nearest you. Contractors and commercial teams can send specifications through the contractor form.',
  ctaPrimary: { label: 'Book a showroom visit', href: '/book' },
  ctaSecondary: { label: 'Open the contractor form', href: '/builders#builder-contact' },
  ctaFootnote: 'Comparing materials? See [engineered quartz](/stones/engineered-quartz) and [natural granite](/stones/natural-granite).',
};

export const servicePages: Record<string, ServicePage> = {
  [SOLID_SURFACE_PATH]: solidSurface,
};
