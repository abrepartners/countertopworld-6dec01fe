export type CareerRole = {
  slug: string;
  title: string;
  shop: 'Bryant' | 'Rogers' | 'Northwest Arkansas' | 'Bryant, Rogers';
  summary: string;
  listed: boolean;
  datePosted: string;
  salesRole: boolean;
};

export const callbackDays = 5;
export const showCallbackPromise = true;
export const heroImage: string | null = null;
export const apprenticeship = true;

export const apprenticeshipIntro = "Countertop World is joining the ISFA National Registered Apprenticeship Program, approved by the U.S. Department of Labor's Office of Apprenticeship on December 11, 2026.";
export const apprenticeshipCopy = {
  eyebrow: 'APPRENTICESHIP',
  headline: 'Learn the trade. Get paid while you do.',
  paragraphs: [
    apprenticeshipIntro,
    'Apprentices earn wages while they learn, train alongside experienced fabricators, and complete related instruction through ISFA Academy. The program runs about three years, built on a 6,000 hour on-the-job learning framework with at least 432 hours of related instruction. Apprentices who complete the requirements are eligible for a nationally recognized Certificate of Completion of Apprenticeship.',
    'Training covers natural stone, engineered stone and porcelain, slab handling, fabrication equipment, CNC operations, installation, quality control and occupational safety, including silica exposure prevention.',
  ],
  audience: 'People who like working with their hands and want a trade.',
  button: 'Apply for the apprenticeship',
};

export const careerRoles: CareerRole[] = [
  {
    slug: 'sales-consultant-bryant', title: 'Sales Consultant', shop: 'Bryant',
    summary: 'Walk customers through the showroom and slab yard, write the quote, run every follow-up in our sales system, and help the team learn it.',
    listed: true, datePosted: '2027-01-04', salesRole: true,
  },
  {
    slug: 'sales-consultant-rogers', title: 'Sales Consultant', shop: 'Rogers',
    summary: 'Same role for our Northwest Arkansas showroom.',
    listed: true, datePosted: '2027-01-04', salesRole: true,
  },
  {
    slug: 'apprentice-fabricator', title: 'Apprentice Fabricator', shop: 'Rogers',
    summary: 'Paid, on-the-job training in stone fabrication.',
    listed: true, datePosted: '2027-01-04', salesRole: false,
  },
  {
    slug: 'outside-sales-builder-rep', title: 'Outside Sales / Builder Rep', shop: 'Northwest Arkansas',
    summary: 'Build working relationships with builders, remodelers and designers.',
    listed: true, datePosted: '2027-01-04', salesRole: true,
  },
  {
    slug: 'fabricator-installer-templater', title: 'Fabricator, Installer or Templater (experienced)', shop: 'Bryant, Rogers',
    summary: 'For people who already know the trade.',
    listed: true, datePosted: '2027-01-04', salesRole: false,
  },
];

export const listedRoles = careerRoles.filter(role => role.listed && (role.slug !== 'apprentice-fabricator' || apprenticeship));
export const heardOptions = [
  { value: 'school', label: 'school or counselor' },
  { value: 'community-college', label: 'community college' },
  { value: 'workforce-center', label: 'workforce center' },
  { value: 'friend-family', label: 'friend or family' },
  { value: 'employee', label: 'a Countertop World employee' },
  { value: 'social', label: 'social media' },
  { value: 'shop-sign', label: 'the shop sign' },
  { value: 'other', label: 'other' },
];

export const careersCopy = {
  title: 'Careers at Countertop World | Stone Fabrication Jobs in Arkansas',
  description: 'Join Countertop World in Bryant or Rogers. Sales, fabrication and install roles. Learn from people who cut and install stone every day.',
  h1: 'Build something that lasts.',
  subhead: "We cut, finish and install stone for Arkansas homes, builders and businesses. If you take pride in work people use every day, there's a place for you here.",
  benefits: [
    { title: 'Made here.', body: 'Every job is cut in our own shops in Bryant and Rogers by people who live here.' },
    { title: 'You learn from people who do it every day.', body: 'New team members train next to experienced fabricators, installers and sales staff.' },
    { title: 'Safety is part of the job.', body: 'Wet cutting, dust control and protective gear are how we work, not extras.' },
  ],
  generalSummary: "Send us your name and what you're good at. We keep every application on file.",
};

export const hiringSteps = [
  'Apply here. It takes about 3 minutes.',
  showCallbackPromise ? `We call you within ${callbackDays} business days.` : 'We call you.',
  'Come see the shop. Meet the team, watch the work, ask questions.',
  "If it's a fit, we make an offer.",
];

export const thankYou = showCallbackPromise
  ? `Got it. We'll call you within ${callbackDays} business days. In the meantime, come see what we make:`
  : "Got it. We'll call you.";

const origin = 'https://countertopworldar.com';
export const careersOgImage = `${origin}/refer/cw-logo.png`;

export function careerPageHead(role?: CareerRole) {
  return {
    path: role ? `/careers/${role.slug}` : '/careers',
    title: role ? `${role.title} (${role.shop}) | Careers at Countertop World` : careersCopy.title,
    description: role ? role.summary : careersCopy.description,
    ogImage: careersOgImage,
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Careers', path: '/careers' },
      ...(role ? [{ name: `${role.title} (${role.shop})`, path: `/careers/${role.slug}` }] : []),
    ],
  };
}

export function jobPosting(role: CareerRole) {
  const location = (city: 'Bryant' | 'Rogers') => ({
    '@type': 'Place',
    address: {
      '@type': 'PostalAddress',
      streetAddress: city === 'Bryant' ? '26096 Interstate 30' : '1706 W Commerce Dr',
      addressLocality: city, addressRegion: 'AR',
      postalCode: city === 'Bryant' ? '72022' : '72756', addressCountry: 'US',
    },
  });
  return {
    '@context': 'https://schema.org', '@type': 'JobPosting',
    title: role.title, description: `<p>${role.summary}</p>`, datePosted: role.datePosted,
    employmentType: 'FULL_TIME',
    hiringOrganization: {
      '@type': 'Organization', name: 'Countertop World', sameAs: origin,
      logo: `${origin}/refer/cw-logo.png`,
    },
    jobLocation: role.shop === 'Bryant, Rogers'
      ? [location('Bryant'), location('Rogers')]
      : location(role.shop === 'Bryant' ? 'Bryant' : 'Rogers'),
    directApply: true,
  };
}
