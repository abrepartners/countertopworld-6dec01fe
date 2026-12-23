// Landing pages for paid ads. One layout (src/components/AdLandingLayout.tsx)
// draws every page here, so a new ad page is a new entry, a route in App.tsx
// and nothing else.
//
// These pages stay out of Google search (noindex) on purpose: the city pages
// carry the search traffic, and a second Rogers page would compete with
// /areas/rogers and /areas/springdale. Ads still work with noindex.
//
// Keep this file free of imports: scripts/prerender.mjs loads it on its own.
// The turnaround comes from claims.json through getLandingPages(). Never type it
// here. No prices, no "free", no equipment brands and no Saturday walk-ins.

type Claims = { slabs: string; turnaroundDays: string };

export type LandingPage = {
  path: string;
  region: string; // sent with the question form, so the CRM shows where it came from
  metaTitle: string;
  metaDescription: string;
  kicker: string;
  h1: string;
  h1Accent: string;
  lead: string;
  points: string[];
  calendar: { id: string; showroom: 'bryant' | 'rogers'; preferredLocation: 'Bryant' | 'Rogers'; heading: string };
  showroom: { name: string; address: string; phone: string; hours: string; mapQuery: string };
  drives: { from: string; time: string }[];
  showroomPhotos: { src800: string; src1600: string; w: number; h: number; alt: string }[];
  projectPhotoIds: string[];
  materials: { name: string; img: string; text: string }[];
  steps: { title: string; text: string }[];
  faq: { q: string; a: string }[];
};

export function getLandingPages(claims: Claims): Record<'nwa', LandingPage> {
  return {
    nwa: {
      path: '/nwa-countertops',
      region: 'Northwest Arkansas',
      metaTitle: 'Countertops in Northwest Arkansas | Rogers Showroom | Countertop World',
      metaDescription:
        `Granite, quartz, marble and quartzite countertops for Northwest Arkansas. Pick your slab from ${claims.slabs} at our Rogers showroom, cut and installed by our own crew. Book a visit.`,
      kicker: 'Rogers Showroom',
      h1: 'Northwest Arkansas countertops,',
      h1Accent: 'made in Rogers.',
      lead:
        `Walk ${claims.slabs} slabs, pick the exact one for your kitchen or bath, and leave the rest to us. Our own crew measures, cuts and installs it.`,
      points: [
        'Granite, quartz, marble and quartzite, side by side',
        `Installed ${claims.turnaroundDays} after we template`,
        'One crew from first measurement to final install',
      ],
      calendar: {
        id: 'nr2uPqa8ofKqFcSXjhsN',
        showroom: 'rogers',
        preferredLocation: 'Rogers',
        heading: 'Book your Rogers showroom visit',
      },
      showroom: {
        name: 'Rogers Showroom',
        address: '1706 W Commerce Dr, Rogers, AR 72756',
        phone: '(479) 900-9119',
        hours: 'Monday to Friday, 8am to 5pm',
        mapQuery: 'Countertop+World,1706+W+Commerce+Dr,Rogers,AR+72756',
      },
      drives: [
        { from: 'Bentonville', time: 'about 10 min' },
        { from: 'Springdale', time: 'about 15 min' },
        { from: 'Fayetteville', time: 'about 25 min' },
      ],
      showroomPhotos: [
        { src800: '/areas/rogers/areas-rogers-06-800.webp', src1600: '/areas/rogers/areas-rogers-06-1600.webp', w: 1600, h: 1067, alt: 'Long row of upright slabs on racks along a polished concrete floor in the Rogers showroom' },
        { src800: '/areas/rogers/areas-rogers-03-800.webp', src1600: '/areas/rogers/areas-rogers-03-1600.webp', w: 1600, h: 1199, alt: 'Aerial view of the Rogers showroom and shop beside Commerce Drive' },
      ],
      projectPhotoIds: ['kitchen-blue-island', 'kitchen-slab-range-wall', 'bath-brown-veined-vanity'],
      materials: [
        { name: 'Quartz', img: '/materials/engineered-quartz.webp', text: 'Never needs sealing. A strong pick for a busy kitchen.' },
        { name: 'Granite', img: '/materials/natural-granite.webp', text: 'Handles heat well. No two slabs are the same.' },
        { name: 'Marble', img: '/materials/marble.webp', text: 'Soft veining that suits a bath or a statement island.' },
        { name: 'Quartzite', img: '/materials/quartzite.webp', text: 'Natural stone with a marble look and more strength.' },
      ],
      steps: [
        { title: 'Visit the showroom', text: 'Bring rough sizes, photos or a cabinet door. We help you narrow it down.' },
        { title: 'Pick your slab', text: 'You choose the actual slab for your home, not a small sample.' },
        { title: 'We template', text: 'Once your cabinets are set, we measure the space digitally.' },
        { title: 'We cut and install', text: `Our own crew installs it ${claims.turnaroundDays} after template.` },
      ],
      faq: [
        { q: 'Do I need an appointment?', a: 'No. You can walk in Monday through Friday, 8am to 5pm. An appointment sets aside a team member for you. Saturday visits are by private appointment.' },
        { q: 'Which towns do you serve from Rogers?', a: 'Rogers, Bentonville, Springdale, Fayetteville, Lowell, Cave Springs, Tontitown and the towns around them.' },
        { q: 'How long does it take?', a: `Installation is ${claims.turnaroundDays} after we template. We template once your cabinets are set, so picking your slab early helps.` },
        { q: 'What does it cost?', a: 'It depends on the stone, the size and the details, like the edge and the sink cutout. Bring your rough sizes and we will price your project with you.' },
        { q: 'Do you use subcontractors?', a: 'No. Our own employees template, cut and install every job.' },
      ],
    },
  };
}
