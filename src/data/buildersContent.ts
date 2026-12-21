// Builders page copy, shared by:
//   1. src/pages/Builders.tsx — the hydrated React page.
//   2. scripts/prerender.mjs — the static HTML snapshot injected into #root
//      for /builders so raw-HTML crawlers see the real page content.
//
// Moved verbatim from Builders.tsx (2026-12-20); no copy was changed. Must
// stay dependency-free: prerender.mjs imports it via a single-file esbuild
// transform with no bundling, so business facts that live in claims.json are
// passed in rather than imported.

export type BuildersClaims = {
  turnaroundDays: string;
  turnaroundPhrase: string;
  turnaroundChip: string;
};

export type BuildersContent = ReturnType<typeof getBuildersContent>;

export function getBuildersContent(claims: BuildersClaims) {
  return {
    metaTitle: 'Builder & Contractor Countertop Services | Countertop World — Bryant & Rogers, AR',
    metaDescription: `Arkansas stone fabrication for builders and contractors. ${claims.turnaroundPhrase}, volume pricing, laser templating, and in-house installation. Granite, Quartz, Marble, Quartzite countertops. Two locations: Bryant and Rogers.`,
    kicker: 'Builder & Contractor Program',
    h1Lead: 'On time, on budget,',
    h1Accent: 'every project.',
    heroSubtitle: `You need a fabricator who won't hold up your build. Two Arkansas locations, 1,000+ slabs in stock, and a ${claims.turnaroundPhrase} from template to install. No middlemen. No subcontractors.`,

    metrics: [
      { value: claims.turnaroundChip, label: 'Business Days, Template to Install' },
      { value: '100%', label: 'In-House Fabrication' },
      { value: '1,000+', label: 'Slabs in Stock' },
      { value: '2', label: 'Arkansas Locations' },
    ],

    benefitsHeading: 'Built for your timeline, not ours.',
    benefits: [
      { title: `${claims.turnaroundPhrase}.`, desc: `Standard projects go from template to install in ${claims.turnaroundDays}. Multi-unit projects get dedicated scheduling. We give you a firm date and hit it.` },
      { title: '100% in-house.', desc: 'Every cut, every finish, every install is done by our crew. No subcontractors. One team, one point of accountability.' },
      { title: 'Laser-perfect templates.', desc: 'We laser-scan your spaces down to the millimeter. The stone fits right the first time. No re-cuts, no wasted days.' },
      { title: 'Volume pricing.', desc: 'Multi-unit and subdivision projects get builder rates and priority scheduling. The more you build, the better the pricing.' },
    ],

    servicesHeading: 'Every project type. One fabricator.',
    services: [
      { title: 'New Construction', desc: 'Custom countertops for new builds. Pick the slab or send a spec sheet, and we handle template through install on your timeline.' },
      { title: 'Multi-Unit & Subdivision', desc: 'Consistent quality across 5 units or 50. We reserve slab lots for visual consistency and offer dedicated scheduling for your build sequence.' },
      { title: 'Remodel & Renovation', desc: 'Kitchen and bath upgrades for your remodel projects. We work around your schedule and coordinate with your other trades.' },
    ],

    stepsHeading: 'From quote to install in 5 steps.',
    steps: [
      { num: '01', title: 'Get a quote.', desc: 'Tell us the scope. We respond within 24 hours with a detailed estimate.' },
      { num: '02', title: 'Select materials.', desc: 'Pick from 1,000+ slabs at either showroom, or send us your spec sheet.' },
      { num: '03', title: 'We template.', desc: 'Our crew laser-scans the space. 30 minutes, millimeter precision.' },
      { num: '04', title: 'We fabricate.', desc: 'CNC saws and Sasso-Lux finishing. Everything stays in our shop.' },
      { num: '05', title: 'We install.', desc: 'Our crew handles the install. Clean site, no punch list surprises.' },
    ],

    materials: [
      { name: 'Engineered Quartz', tag: 'Most Popular', link: '/stones/engineered-quartz', img: '/materials/engineered-quartz.webp' },
      { name: 'Natural Granite', tag: 'Timeless', link: '/stones/natural-granite', img: '/materials/natural-granite.webp' },
      { name: 'Marble', tag: 'Luxury', link: '/stones/marble', img: '/materials/marble.webp' },
      { name: 'Quartzite', tag: 'Premium', link: '/stones/quartzite', img: '/materials/quartzite.webp' },
      { name: 'Porcelain', tag: 'Modern', link: '/stones/porcelain', img: '/materials/porcelain.webp' },
      { name: 'Soapstone & Onyx', tag: 'Exotic', link: '/stones/soapstone-onyx', img: '/materials/onyx.webp' },
    ],

    faqHeading: 'Common builder questions.',
    faq: [
      { q: 'What is your standard turnaround time for builder projects?', a: `${claims.turnaroundDays} from template to install for standard kitchen countertop projects. Multi-unit projects get dedicated scheduling to keep your build on track. We provide a firm timeline before we start.` },
      { q: 'Do you offer volume pricing for subdivisions and multi-unit builds?', a: 'Yes. Multi-unit and subdivision projects receive builder rates with priority scheduling. Contact us with your project scope and unit count for a custom quote.' },
      { q: 'What areas do you serve?', a: 'We serve Central and Northwest Arkansas from two locations, Bryant and Rogers, and regularly take projects beyond them, including Searcy, Heber Springs, Stuttgart, and Grand Lake in Oklahoma. Our own install crews handle every project.' },
      { q: 'Do you handle templating and installation, or just fabrication?', a: 'Everything is in-house. We laser-template, fabricate on CNC saws with Sasso-Lux finishing, and install with our own crew. No subcontractors at any stage.' },
      { q: 'What stone materials do you carry?', a: 'We stock 1,000+ slabs including Engineered Quartz, Natural Granite, Marble, Quartzite, Porcelain, Soapstone, and Onyx. New shipments arrive weekly. Builders can visit either showroom or send a spec sheet.' },
      { q: 'How do I set up a builder account?', a: 'Call us at (501) 481-8117 (Bryant) or (479) 900-9119 (Rogers), or fill out the form below. We will set you up with a dedicated point of contact, builder pricing, and priority scheduling.' },
      { q: 'Can you match slab selections across multiple units?', a: 'Yes. For multi-unit projects, we reserve slab lots to maintain visual consistency across all units. We also digitize veining patterns to match seams and waterfall edges.' },
    ],

    // Internal-link block (added 2026-12-20). Wording reuses the existing
    // /areas page copy; no new service claims.
    areasKicker: 'Service Areas',
    areasHeading: 'Where we build.',
    areasSubtitle: 'Our Bryant shop covers Central Arkansas and our Rogers shop covers Northwest Arkansas. Every countertop is measured, cut, and installed by our own team.',
  };
}
