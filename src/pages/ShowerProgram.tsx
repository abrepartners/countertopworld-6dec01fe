import claims from '@/data/claims.json';
import { useEffect, useState, useCallback, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';
import SmsConsent from '../components/SmsConsent';
import {
  ArrowLeft, ArrowRight, Clock, Droplets, Sparkles, Ruler,
  ChevronDown, Home, Hammer, Store,
} from 'lucide-react';
import { applyPageHead } from '../lib/pageHead';
import { submitLead } from '../lib/lead';
import { trackLead } from '../lib/tracking';
import { useReveal } from '../hooks/useReveal';

// Shower program (David McDougall, Dec 2026). David's written answers, Dec 21 2026:
// - Say "installed in 1 to 2 days" (the in-home install), never "a new shower in 1 to 2 days".
// - Levels: Good = Durasein solid surface, Better = Milestone porcelain, Best = Anatolia Aeterna slab.
//   Good is not porcelain. Cambria quartz sits above the three. The shower pan is a separate pick
//   at every level: white quartz or matching Cambria.
// - No Jonesboro. Dealer calls go to David.
// - Financing: no wording on this page until Sherline confirms the Wells Fargo offer and David
//   approves the exact text.
const PATH = '/shower-remodel';
const INSTALL = claims.showerInstallDays; // "1 to 2 days"

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const { ref, visible } = useReveal(0.12);
  const delayClass = delay ? `reveal-delay-${delay}` : '';
  return <div ref={ref} className={`reveal ${visible ? 'visible' : ''} ${delayClass} ${className}`}>{children}</div>;
}

function scrollToId(id: string, e?: React.MouseEvent) {
  e?.preventDefault();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function PillButton({ children, href, gold = false, size = 'default', type }: {
  children: ReactNode; href?: string; gold?: boolean; size?: 'default' | 'lg'; type?: 'submit';
}) {
  const sz = size === 'lg' ? 'px-8 py-3.5 text-[14px]' : 'px-6 py-3 text-[13px]';
  const base = `inline-flex items-center justify-center rounded-[6px] tracking-wide transition-all duration-500 border font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-gold focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian ${sz}`;
  const outline = 'border-stone-gold/30 text-vein-white hover:bg-stone-gold hover:text-obsidian hover:border-stone-gold';
  const goldS = 'bg-stone-gold text-obsidian border-stone-gold hover:bg-stone-gold-light';
  const cls = `${base} ${gold ? goldS : outline}`;
  if (href?.startsWith('#')) return <a href={href} onClick={e => scrollToId(href.slice(1), e)} className={cls}>{children}</a>;
  if (href) return <a href={href} className={cls}>{children}</a>;
  return <button type={type} className={cls}>{children}</button>;
}

function MarbleVeins() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none vein-animate" viewBox="0 0 1440 900" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
      <path d="M-50,200 Q200,180 400,320 T800,280 T1200,400 T1500,300" stroke="rgba(201,169,110,0.12)" strokeWidth="1" fill="none"/>
      <path d="M-50,400 Q300,350 500,500 T900,450 T1300,550 T1500,480" stroke="rgba(201,169,110,0.08)" strokeWidth="0.8" fill="none"/>
      <path d="M-50,600 Q250,580 450,650 T850,600 T1250,700 T1500,650" stroke="rgba(201,169,110,0.06)" strokeWidth="0.6" fill="none"/>
    </svg>
  );
}

export const showerFaq = [
  { q: 'How long does a slab shower remodel take?', a: `We measure your shower first and cut your walls in our shop. After that, your shower is installed in ${INSTALL}, so your bathroom is not torn up for weeks of tiling.` },
  { q: 'Why slab walls instead of tile?', a: 'Large slabs cover a shower wall with only a few seams, so there is far less grout to stain, crack or grow mildew. Solid surface and porcelain are non-porous, so they do not need sealing.' },
  { q: 'What are my material choices?', a: 'Good is Durasein solid surface, Better is Milestone porcelain, and Best is Anatolia Aeterna slab. Cambria quartz walls are available above all three. Every level also lets you pick the shower pan: white quartz or matching Cambria.' },
  { q: 'Is the shower pan included?', a: 'The shower pan is its own pick at every level. Choose white quartz or a matching Cambria pan, and we install it with your walls.' },
  { q: 'Do you work with contractors, flippers and dealers?', a: 'Yes. We can install it for you, cut panels to your measurements for your own crew, or set up your showroom to sell the program. Choose your option in the form below and we will call you.' },
  { q: 'Which homes is this a good fit for?', a: 'Older homes with a dated tile shower or a tub you no longer use, rental and flip properties, and anyone who wants a new shower without a long remodel.' },
];

export default function ShowerProgramPage() {
  const [loaded, setLoaded] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [who, setWho] = useState('Homeowner');
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  useEffect(() => { setLoaded(true); }, []);

  useEffect(() => {
    const cleanupHead = applyPageHead({
      title: `Shower Remodel, Installed in ${INSTALL} | Countertop World`,
      description: `Replace your old tile shower with slab walls cut in our Arkansas shop and installed in ${INSTALL}. Solid surface, porcelain or Cambria quartz.`,
      path: PATH,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Shower Remodel', path: PATH },
      ],
    });

    const faqScript = document.createElement('script');
    faqScript.id = 'shower-faq-schema';
    faqScript.type = 'application/ld+json';
    faqScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: showerFaq.map(item => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
    document.getElementById('shower-faq-schema')?.remove();
    document.head.appendChild(faqScript);

    const svcScript = document.createElement('script');
    svcScript.id = 'shower-service-schema';
    svcScript.type = 'application/ld+json';
    svcScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Shower Remodel',
      serviceType: 'Shower remodel with solid surface, porcelain and quartz slab walls',
      provider: {
        '@type': 'LocalBusiness',
        name: 'Countertop World',
        address: [
          { '@type': 'PostalAddress', streetAddress: '26096 Interstate 30', addressLocality: 'Bryant', addressRegion: 'AR', postalCode: '72022' },
          { '@type': 'PostalAddress', streetAddress: '1706 Commerce Dr', addressLocality: 'Rogers', addressRegion: 'AR', postalCode: '72756' },
        ],
        telephone: ['(501) 481-8117', '(479) 900-9119'],
        url: 'https://countertopworldar.com' + PATH,
      },
      areaServed: { '@type': 'State', name: 'Arkansas' },
      description: `Shower remodels with slab walls cut in our Arkansas shop and installed in ${INSTALL}. Choose Durasein solid surface, Milestone porcelain, Anatolia Aeterna slab or Cambria quartz.`,
    });
    document.getElementById('shower-service-schema')?.remove();
    document.head.appendChild(svcScript);

    return () => { cleanupHead(); faqScript.remove(); svcScript.remove(); };
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus('submitting');
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.append('clientType', who);
    submitLead(formData, 'shower').then(({ ok, eventId }) => {
      if (ok) { trackLead({ eventId }); setFormStatus('success'); form.reset(); }
      else setFormStatus('error');
    });
  }, [who]);

  const metrics = [
    { value: INSTALL.replace(' days', ''), label: 'Days to install' },
    { value: '3', label: 'Levels to choose from' },
    { value: '4', label: 'Wall materials' },
    { value: 'AR', label: 'Cut in our own shop' },
  ];

  const reasons = [
    { Icon: Clock, title: `Installed in ${INSTALL}.`, desc: 'We measure first and cut your walls in our shop. In your home it is tear-out and install, not weeks of tile work.' },
    { Icon: Droplets, title: 'Almost no grout.', desc: 'Large slabs cover each wall with only a few seams. Less grout means less staining, cracking and mildew.' },
    { Icon: Sparkles, title: 'Easy to keep clean.', desc: 'Solid surface and porcelain are non-porous, so they do not soak up water or soap and do not need sealing.' },
    { Icon: Ruler, title: 'Cut to fit your shower.', desc: 'We measure your space and cut every panel on our CNC equipment in Arkansas. The stone fits the first time.' },
  ];

  const levels = [
    { tag: 'Good', title: 'Durasein solid surface.', desc: 'Smooth, seamless-look solid surface walls. A bright, easy shower that looks new for years.', img: '/shower/level-good.webp' },
    { tag: 'Better', title: 'Milestone porcelain.', desc: 'Porcelain slab walls in marble and stone looks, without the upkeep of real stone.', img: '/shower/level-better.webp' },
    { tag: 'Best', title: 'Anatolia Aeterna slab.', desc: 'Full-height statement slabs with matched panels for a spa look. The shower becomes the room.', img: '/materials/insp/mar-statuario-spa.webp' },
  ];

  const steps = [
    { num: '01', title: 'Tell us about your shower.', desc: 'Fill out the form or call. We talk through your bath, your style and your budget.' },
    { num: '02', title: 'Choose your level.', desc: 'Pick good, better, best or Cambria, then your shower pan.' },
    { num: '03', title: 'We measure.', desc: 'Our team measures your shower so every panel is cut to fit.' },
    { num: '04', title: 'We cut it in Arkansas.', desc: 'Your walls are cut and finished in our shop, not trucked in from across the country.' },
    { num: '05', title: `Installed in ${INSTALL}.`, desc: 'Old shower out, new walls and pan in. Clean up and enjoy.' },
  ];

  const paths = [
    { Icon: Home, title: 'Homeowners', desc: 'We handle it from measure to install. Ideal for older homes with a dated tile shower or a tub you never use.' },
    { Icon: Hammer, title: 'Contractors and flippers', desc: 'Send us your measurements and we cut the panels for your crew to install, or we install it for you. Quick turns for flips and rentals.' },
    { Icon: Store, title: 'Dealers and showrooms', desc: `Offer your customers a slab shower installed in ${INSTALL}. We cut it, you sell it. Ask about becoming a dealer.` },
  ];

  const inputCls = 'w-full bg-transparent border-b border-stone-gold/15 py-4 text-[15px] text-vein-white font-light placeholder:text-cool-gray/60 outline-none focus:border-stone-gold transition-colors duration-500';

  return (
    <div className="min-h-screen bg-obsidian antialiased lining-nums">
      <nav className="fixed top-0 inset-x-0 z-50 bg-obsidian/80 backdrop-blur-xl border-b border-stone-gold/10 px-6 h-14 flex items-center justify-between" aria-label="Site navigation">
        <Link to="/" className="font-display text-[16px] font-medium text-stone-gold tracking-tight no-underline">Countertop World</Link>
        <div className="flex items-center gap-6">
          <Link to="/" className="hidden md:flex items-center gap-1.5 text-[13px] text-cool-gray hover:text-vein-white transition-colors no-underline">
            <ArrowLeft size={16} /> Home
          </Link>
          <a href="#shower-quote" onClick={e => scrollToId('shower-quote', e)} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-[6px] text-[12px] font-medium tracking-wide bg-stone-gold text-obsidian hover:bg-stone-gold-light transition-all duration-500">Get a shower quote</a>
        </div>
      </nav>

      <main id="main-content">
        {/* HERO */}
        <section aria-labelledby="shower-hero-heading" className="relative min-h-[85vh] flex flex-col items-center justify-center pt-28 pb-0 px-6 overflow-hidden bg-obsidian">
          <div className="absolute inset-0">
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(201,169,110,0.04) 0%, transparent 70%)' }} />
            <MarbleVeins />
          </div>
          <div className={`text-center max-w-4xl mx-auto z-10 flex flex-col items-center transition-all duration-[1200ms] ease-out ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="inline-flex items-center gap-2 bg-granite/80 backdrop-blur-sm border border-stone-gold/15 rounded-[6px] px-4 py-1.5 mb-10">
              <Droplets size={12} className="text-stone-gold" />
              <span className="font-mono text-[11px] text-cool-gray tracking-[3px] uppercase">Slab Shower Program</span>
            </div>
            <h1 id="shower-hero-heading" className="font-display text-[clamp(2.5rem,7vw,5.5rem)] font-light text-vein-white tracking-tighter leading-[1.05] mb-8">
              Slab shower walls,<br /><span className="font-semibold text-stone-gold">installed in {INSTALL}.</span>
            </h1>
            <p className="text-[17px] md:text-[19px] text-cool-gray font-light leading-relaxed max-w-xl mb-10">
              We replace your tired tile shower with solid surface, porcelain or quartz slab walls. Far less grout and a look that lasts. Measured first, cut in our Arkansas shop, then installed fast.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <PillButton href="#shower-quote" gold size="lg">Get a shower quote <ArrowRight size={14} className="ml-2" /></PillButton>
              <PillButton href="#how-it-works" size="lg">How it works</PillButton>
            </div>
          </div>
          <div className={`w-full max-w-[1440px] mt-16 mx-auto aspect-[4/3] md:aspect-[21/9] overflow-hidden rounded-[12px] relative transition-all duration-[1500ms] delay-300 ease-out ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
            <img src="/materials/insp/mar-statuario-spa.webp" alt="Walk-in shower with full-height bookmatched marble-look slab walls and a rain shower head" className="w-full h-full object-cover brightness-[0.8] contrast-[1.05]" />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/40 via-transparent to-transparent pointer-events-none" />
          </div>
          <div className={`w-full border-t border-stone-gold/15 bg-granite/50 transition-all duration-1000 delay-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
            <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12 grid grid-cols-2 md:grid-cols-4 gap-8" aria-label="Key facts">
              {metrics.map((m, i) => <div key={i} className="text-center"><div className="font-display text-[26px] md:text-[32px] font-light text-vein-white tracking-tight mb-1">{m.value}</div><div className="font-mono text-[10px] text-cool-gray tracking-[3px] uppercase">{m.label}</div></div>)}
            </div>
          </div>
        </section>

        {/* WHY SLAB WALLS */}
        <Reveal>
          <section aria-labelledby="why-heading" className="py-28 md:py-36 px-6 lg:px-10 bg-obsidian">
            <div className="max-w-[1440px] mx-auto">
              <div className="max-w-2xl mb-16 md:mb-20">
                <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Why Slab Walls</p>
                <h2 id="why-heading" className="font-display text-[clamp(1.8rem,4vw,3rem)] font-light text-vein-white tracking-tight leading-tight mb-6">Less grout. Less cleaning. Less time torn up.</h2>
                <p className="text-[17px] text-cool-gray font-light leading-relaxed">Showers in older homes are usually small tiles and a lot of grout lines. Slab walls replace all of that with a few large panels that stay clean.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {reasons.map((b, i) => (
                  <Reveal key={i} delay={i + 1}>
                    <div className="bg-granite rounded-[12px] p-8 border border-stone-gold/10 hover:border-stone-gold/25 transition-all duration-500 h-full">
                      <div className="w-10 h-10 rounded-[8px] border border-stone-gold/15 bg-obsidian flex items-center justify-center mb-5">
                        <b.Icon size={18} className="text-stone-gold" />
                      </div>
                      <h3 className="text-[17px] text-vein-white font-medium tracking-tight mb-2">{b.title}</h3>
                      <p className="text-[14px] text-cool-gray font-light leading-relaxed">{b.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* LEVELS */}
        <Reveal>
          <section aria-labelledby="levels-heading" className="py-28 md:py-36 px-6 lg:px-10 bg-granite/50 border-y border-stone-gold/10">
            <div className="max-w-[1440px] mx-auto">
              <div className="text-center mb-16 md:mb-20">
                <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Good, Better, Best</p>
                <h2 id="levels-heading" className="font-display text-[clamp(1.8rem,4vw,3rem)] font-light text-vein-white tracking-tight mb-4">Three levels. One fast install.</h2>
                <p className="text-[15px] text-cool-gray font-light max-w-md mx-auto">Every level is measured, cut to fit in our shop and installed in {INSTALL}.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {levels.map((l, i) => (
                  <Reveal key={i} delay={i + 1}>
                    <article className="bg-obsidian rounded-[12px] overflow-hidden border border-stone-gold/10 hover:border-stone-gold/25 transition-all duration-500 h-full">
                      <div className="aspect-[4/3] overflow-hidden bg-granite">
                        <img src={l.img} alt={`${l.tag} level: ${l.title.replace('.', '')} shower walls`} loading="lazy" className="w-full h-full object-cover brightness-[0.85]" />
                      </div>
                      <div className="p-8">
                        <span className="font-mono text-[9px] font-medium tracking-[3px] uppercase text-stone-gold">{l.tag}</span>
                        <h3 className="font-display text-[22px] text-vein-white font-medium tracking-tight mt-1 mb-3">{l.title}</h3>
                        <p className="text-[14px] text-cool-gray font-light leading-relaxed">{l.desc}</p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-obsidian rounded-[12px] p-8 border border-stone-gold/25">
                  <span className="font-mono text-[9px] font-medium tracking-[3px] uppercase text-stone-gold">Above Best</span>
                  <h3 className="font-display text-[22px] text-vein-white font-medium tracking-tight mt-1 mb-3">Cambria quartz.</h3>
                  <p className="text-[14px] text-cool-gray font-light leading-relaxed">Cambria quartz walls sit above all three levels. <Link to="/stones/engineered-quartz" className="text-stone-gold hover:text-stone-gold-light underline underline-offset-4">See our Cambria and quartz page</Link>.</p>
                </div>
                <div className="bg-obsidian rounded-[12px] p-8 border border-stone-gold/10">
                  <span className="font-mono text-[9px] font-medium tracking-[3px] uppercase text-stone-gold">Every Level</span>
                  <h3 className="font-display text-[22px] text-vein-white font-medium tracking-tight mt-1 mb-3">Pick your shower pan.</h3>
                  <p className="text-[14px] text-cool-gray font-light leading-relaxed">The pan is its own pick at every level: white quartz or matching Cambria.</p>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* HOW IT WORKS */}
        <Reveal>
          <section id="how-it-works" aria-labelledby="process-heading" className="py-28 md:py-36 px-6 lg:px-10 bg-obsidian scroll-mt-16">
            <div className="max-w-[1440px] mx-auto">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 md:mb-20 gap-6">
                <div>
                  <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">How It Works</p>
                  <h2 id="process-heading" className="font-display text-[clamp(1.8rem,4vw,3rem)] font-light text-vein-white tracking-tight">From old shower to new in 5 steps.</h2>
                </div>
                <p className="text-[14px] text-cool-gray font-light max-w-sm leading-relaxed">Your measurements come with the job. One team, start to finish.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-0">
                {steps.map((step, idx) => (
                  <Reveal key={idx} delay={idx + 1}>
                    <div className="relative p-6 md:p-8 border-t md:border-t-0 md:border-l first:border-t-0 first:md:border-l-0 border-stone-gold/10">
                      <span className="font-display text-[36px] font-light text-stone-gold/20 tracking-tight block mb-3" aria-hidden="true">{step.num}</span>
                      <h3 className="text-[15px] text-vein-white font-medium tracking-tight mb-2">{step.title}</h3>
                      <p className="text-[12px] text-cool-gray leading-relaxed font-light">{step.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* WHO IT'S FOR */}
        <Reveal>
          <section aria-labelledby="who-heading" className="py-28 md:py-36 px-6 lg:px-10 bg-obsidian">
            <div className="max-w-[1440px] mx-auto">
              <div className="text-center mb-16 md:mb-20">
                <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Who It's For</p>
                <h2 id="who-heading" className="font-display text-[clamp(1.8rem,4vw,3rem)] font-light text-vein-white tracking-tight">We install it, cut it, or help you sell it.</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {paths.map((s, i) => (
                  <Reveal key={i} delay={i + 1}>
                    <div className="bg-granite rounded-[12px] p-8 md:p-10 border border-stone-gold/10 hover:border-stone-gold/25 transition-all duration-500 h-full">
                      <div className="w-12 h-12 rounded-[8px] border border-stone-gold/15 bg-obsidian flex items-center justify-center mb-6">
                        <s.Icon size={22} className="text-stone-gold" />
                      </div>
                      <h3 className="font-display text-[20px] text-vein-white font-medium tracking-tight mb-3">{s.title}</h3>
                      <p className="text-[14px] text-cool-gray font-light leading-relaxed">{s.desc}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        </Reveal>

        {/* FAQ */}
        <Reveal>
          <section aria-labelledby="faq-heading" className="py-28 md:py-36 px-6 lg:px-10 bg-granite/50 border-y border-stone-gold/10">
            <div className="max-w-[800px] mx-auto">
              <div className="text-center mb-16">
                <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Frequently Asked</p>
                <h2 id="faq-heading" className="font-display text-[clamp(1.8rem,4vw,3rem)] font-light text-vein-white tracking-tight">Shower remodel questions.</h2>
              </div>
              <div>
                {showerFaq.map((item, i) => (
                  <div key={i} className="border-b border-stone-gold/15">
                    <button
                      className="w-full text-left py-5 flex justify-between items-center gap-4 text-[15px] font-medium text-vein-white hover:text-stone-gold transition-colors"
                      aria-expanded={faqOpen === i}
                      onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                    >
                      {item.q}
                      <ChevronDown size={20} className={`text-cool-gray shrink-0 transition-transform duration-300 ${faqOpen === i ? 'rotate-180 text-stone-gold' : ''}`} />
                    </button>
                    <div className={`overflow-hidden transition-all duration-400 ${faqOpen === i ? 'max-h-[500px] pb-5' : 'max-h-0'}`}>
                      <p className="text-[14px] text-cool-gray leading-relaxed">{item.a}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-center text-[14px] text-cool-gray font-light mt-12">
                Comparing materials? Read our <Link to="/solid-surface-countertops" className="text-stone-gold hover:text-stone-gold-light underline underline-offset-4">solid surface</Link> and <Link to="/stones/porcelain" className="text-stone-gold hover:text-stone-gold-light underline underline-offset-4">porcelain</Link> guides.
              </p>
            </div>
          </section>
        </Reveal>

        {/* FORM */}
        <Reveal>
          <section id="shower-quote" aria-labelledby="quote-heading" className="py-28 md:py-36 px-6 lg:px-10 bg-obsidian scroll-mt-16">
            <div className="max-w-[800px] mx-auto">
              <div className="text-center mb-16">
                <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Get Started</p>
                <h2 id="quote-heading" className="font-display text-[clamp(2rem,5vw,3.5rem)] font-light text-vein-white tracking-tight leading-tight mb-4">Get your shower quote.</h2>
                <p className="text-[15px] text-cool-gray font-light">Tell us about your shower. We will call you within one business day.</p>
              </div>
              {formStatus === 'success' ? (
                <div className="text-center py-16 animate-fade-in" role="status">
                  <div className="w-16 h-16 rounded-full bg-stone-gold/10 border border-stone-gold/20 flex items-center justify-center mx-auto mb-6"><Droplets size={28} className="text-stone-gold" /></div>
                  <h3 className="font-display text-[28px] text-vein-white font-light tracking-tight mb-4">We'll be in touch.</h3>
                  <p className="text-[16px] text-cool-gray font-light leading-relaxed max-w-md mx-auto mb-8">We got your request. A member of our team will call you within one business day.</p>
                  <PillButton href="/" gold>Back to homepage</PillButton>
                </div>
              ) : (
                <form className="flex flex-col gap-8" onSubmit={handleSubmit}>
                  <fieldset className="flex flex-col gap-3 border-none p-0">
                    <legend className="text-[12px] text-cool-gray font-light tracking-wide mb-3">I am a:</legend>
                    <div className="flex flex-wrap gap-3" role="radiogroup">
                      {['Homeowner', 'Contractor or flipper', 'Dealer or showroom'].map(opt => (
                        <button key={opt} type="button" role="radio" aria-checked={who === opt} onClick={() => setWho(opt)}
                          className={`px-5 py-2.5 rounded-[6px] text-[13px] tracking-wide transition-all duration-500 border ${who === opt ? 'border-stone-gold bg-stone-gold text-obsidian' : 'border-stone-gold/20 text-cool-gray hover:border-stone-gold/40 hover:text-vein-white'}`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="w-full"><label htmlFor="s-name" className="sr-only">Name</label><input id="s-name" name="name" type="text" placeholder="Name" autoComplete="name" required className={inputCls} /></div>
                    <div className="w-full"><label htmlFor="s-zip" className="sr-only">ZIP code</label><input id="s-zip" name="zip" type="text" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} placeholder="ZIP code" autoComplete="postal-code" required className={inputCls} /></div>
                  </div>
                  <div className="flex flex-col md:flex-row gap-8">
                    <div className="w-full"><label htmlFor="s-phone" className="sr-only">Phone</label><input id="s-phone" name="phone" type="tel" placeholder="Phone" autoComplete="tel" required className={inputCls} /></div>
                    <div className="w-full"><label htmlFor="s-email" className="sr-only">Email</label><input id="s-email" name="email" type="email" placeholder="Email" autoComplete="email" className={inputCls} /></div>
                  </div>
                  <div><label htmlFor="s-details" className="sr-only">Details</label><textarea id="s-details" name="details" placeholder="Tell us about your shower (size, tub or walk-in, the look you want)..." rows={3} className={`${inputCls} resize-none`} /></div>
                  <SmsConsent />
                  <div className="mt-4 text-center"><PillButton gold size="lg" type="submit">{formStatus === 'submitting' ? 'Sending...' : 'Get my shower quote'}</PillButton></div>
                  {formStatus === 'error' && <p role="alert" className="mt-4 text-center text-[13px] text-cool-gray">That didn&rsquo;t go through. Please try again, or call Bryant <a href="tel:+15014818117" className="underline">(501) 481-8117</a> or Rogers <a href="tel:+14799009119" className="underline">(479) 900-9119</a>.</p>}
                </form>
              )}
            </div>
          </section>
        </Reveal>
      </main>

      <SiteFooter />
    </div>
  );
}
