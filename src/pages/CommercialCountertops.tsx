import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Clock } from 'lucide-react';
import { applyPageHead } from '../lib/pageHead';
import { commercialContent as c, COMMERCIAL_PATH } from '../data/commercialContent';
import SiteFooter from '../components/SiteFooter';
import SafetyCallout from '../components/SafetyCallout';

const SITE = 'https://countertopworldar.com';
const linkCls = 'text-stone-gold hover:text-stone-gold-light underline underline-offset-4 decoration-stone-gold/30 hover:decoration-stone-gold transition-colors';

// Render [label](/path) inline links as router Links.
function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<Link key={m.index} to={m[2]} className={linkCls}>{m[1]}</Link>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

export default function CommercialCountertops() {
  useEffect(() => {
    const cleanupHead = applyPageHead({
      title: c.metaTitle,
      description: c.metaDescription,
      path: COMMERCIAL_PATH,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Commercial Countertops', path: COMMERCIAL_PATH },
      ],
    });

    // Replace the prerendered schema copies with client-side ones.
    document.getElementById('commercial-faq-schema-ssr')?.remove();
    document.getElementById('commercial-service-schema-ssr')?.remove();
    const faq = document.createElement('script');
    faq.id = 'commercial-faq-schema';
    faq.type = 'application/ld+json';
    faq.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: c.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
    const svc = document.createElement('script');
    svc.id = 'commercial-service-schema';
    svc.type = 'application/ld+json';
    svc.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Commercial Countertop Fabrication and Installation',
      serviceType: 'Commercial Stone Countertop Fabrication and Installation',
      url: SITE + COMMERCIAL_PATH,
      provider: [{ '@id': `${SITE}/#rogers` }, { '@id': `${SITE}/#bryant` }],
      areaServed: { '@type': 'State', name: 'Arkansas' },
      description: c.intro,
    });
    document.head.appendChild(faq);
    document.head.appendChild(svc);
    return () => {
      cleanupHead();
      faq.remove();
      svc.remove();
    };
  }, []);

  return (
    <div className="min-h-screen bg-obsidian antialiased">
      <nav className="fixed top-0 inset-x-0 z-50 bg-obsidian/80 backdrop-blur-xl border-b border-stone-gold/10 px-6 h-14 flex items-center justify-between" aria-label="Site navigation">
        <Link to="/" className="font-display text-[16px] font-medium text-stone-gold tracking-tight no-underline">Countertop World</Link>
        <div className="flex items-center gap-6">
          <Link to="/builders" className="hidden sm:inline text-[13px] text-cool-gray hover:text-vein-white transition-colors no-underline">Builders</Link>
          <Link to="/areas" className="hidden sm:inline text-[13px] text-cool-gray hover:text-vein-white transition-colors no-underline">Service Areas</Link>
          <a href={c.ctaFormHref} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-[6px] text-[12px] font-medium tracking-wide bg-stone-gold text-obsidian hover:bg-stone-gold-light transition-all duration-500 no-underline">Request a bid</a>
        </div>
      </nav>

      <header className="pt-28 pb-16 px-6 text-center bg-granite border-b border-stone-gold/10">
        <span className="inline-block font-mono text-[10px] tracking-[4px] uppercase text-stone-gold bg-stone-gold/10 border border-stone-gold/20 px-3.5 py-1 rounded-[6px] mb-5">{c.kicker}</span>
        <h1 className="font-display text-[clamp(2rem,5vw,3.5rem)] font-light tracking-tight text-vein-white mb-5 max-w-[900px] mx-auto leading-tight">{c.h1}</h1>
        <p className="text-[16px] text-cool-gray font-light max-w-[680px] mx-auto leading-relaxed">{c.intro}</p>
      </header>

      <main id="main-content" className="max-w-[900px] mx-auto px-6 py-16">
        <section aria-labelledby="types-heading" className="mb-16">
          <h2 id="types-heading" className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light tracking-tight mb-8 text-vein-white">{c.projectTypesHeading}</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 list-none p-0 m-0">
            {c.projectTypes.map((t) => (
              <li key={t.title} className="p-5 rounded-[8px] border border-stone-gold/10 bg-granite/40">
                <h3 className="text-[16px] text-vein-white font-medium tracking-tight mb-1.5">{t.title}</h3>
                <p className="text-[14px] text-cool-gray font-light leading-relaxed">{t.desc}</p>
              </li>
            ))}
          </ul>
        </section>

        {c.sections.map((s, i) => (
          <section key={s.heading} aria-labelledby={`commercial-s${i}`} className="mb-16">
            <h2 id={`commercial-s${i}`} className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light tracking-tight mb-6 text-vein-white">{s.heading}</h2>
            {s.paragraphs.map((p, j) => (
              <p key={j} className="text-[15px] md:text-[16px] text-cool-gray font-light leading-relaxed mb-5 last:mb-0"><Inline text={p} /></p>
            ))}
          </section>
        ))}

        <SafetyCallout className="mb-16" />

        <section aria-labelledby="locations-heading" className="mb-16">
          <h2 id="locations-heading" className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light tracking-tight mb-4 text-vein-white">{c.locationsHeading}</h2>
          <p className="text-[15px] text-cool-gray font-light leading-relaxed mb-8">{c.locationsIntro}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {c.locations.map((l) => (
              <address key={l.name} className="not-italic p-6 rounded-[8px] border border-stone-gold/10 bg-granite/40">
                <h3 className="font-display text-[20px] text-vein-white font-medium tracking-tight mb-4">{l.name}</h3>
                <p className="flex items-start gap-2.5 text-[14px] text-cool-gray font-light mb-2"><MapPin size={14} className="text-stone-gold/70 mt-1 flex-shrink-0" aria-hidden="true" />{l.address}</p>
                <p className="flex items-center gap-2.5 text-[14px] text-cool-gray font-light mb-2"><Clock size={14} className="text-stone-gold/70 flex-shrink-0" aria-hidden="true" />{l.hours}</p>
                <p className="flex items-center gap-2.5 text-[14px] mb-4"><Phone size={14} className="text-stone-gold/70 flex-shrink-0" aria-hidden="true" /><a href={l.phoneHref} className="text-vein-white font-medium hover:text-stone-gold transition-colors no-underline">{l.phone}</a></p>
                <Link to={l.areaPath} className="inline-flex items-center gap-1.5 text-[13px] text-stone-gold/80 hover:text-stone-gold transition-colors no-underline">About this location <ArrowRight size={13} aria-hidden="true" /></Link>
              </address>
            ))}
          </div>
        </section>

        <section aria-labelledby="commercial-faq-heading" className="mb-16">
          <h2 id="commercial-faq-heading" className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light tracking-tight mb-6 text-vein-white">{c.faqHeading}</h2>
          {c.faq.map((f) => (
            <div key={f.q} className="border-b border-stone-gold/15 py-5">
              <h3 className="text-[15px] font-medium text-vein-white mb-2">{f.q}</h3>
              <p className="text-[14px] text-cool-gray leading-relaxed">{f.a}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="commercial-cta-heading" className="text-center border-t border-stone-gold/10 pt-12">
          <h2 id="commercial-cta-heading" className="font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light tracking-tight mb-4 text-vein-white">{c.ctaHeading}</h2>
          <p className="text-[15px] text-cool-gray font-light mb-8 max-w-[560px] mx-auto">{c.ctaText}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={c.ctaFormHref} className="inline-flex items-center gap-2 px-8 py-3.5 rounded-[6px] text-[14px] tracking-wide font-medium bg-stone-gold text-obsidian border border-stone-gold hover:bg-stone-gold-light transition-all duration-500 no-underline">
              Open the contractor form <ArrowRight size={14} aria-hidden="true" />
            </a>
            {c.locations.map((l) => (
              <a key={l.phone} href={l.phoneHref} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[6px] text-[14px] font-medium border border-stone-gold/25 text-cool-gray hover:border-stone-gold/50 hover:text-vein-white transition-all duration-500 no-underline">
                {l.name.split(' — ')[0]} {l.phone}
              </a>
            ))}
          </div>
          <p className="text-[13px] text-cool-gray/80 font-light mt-8">
            Residential builder or remodeler? See the <Link to="/builders" className={linkCls}>builder &amp; contractor program</Link>.
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
