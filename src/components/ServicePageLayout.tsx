import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Clock } from 'lucide-react';
import { applyPageHead } from '../lib/pageHead';
import { SERVICE_LOCATIONS, type ServicePage } from '../data/servicePages';
import SiteFooter from './SiteFooter';

// Text-only service landing page (solid surface). Same
// structure and classes as CommercialCountertops.tsx so the design system
// stays consistent; content lives in src/data/servicePages.ts and is also
// prerendered by scripts/prerender.mjs.

const SITE = 'https://countertopworldar.com';
const linkCls = 'text-stone-gold hover:text-stone-gold-light underline underline-offset-4 decoration-stone-gold/30 hover:decoration-stone-gold transition-colors';
const h2Cls = 'font-display text-[clamp(1.5rem,3vw,2.2rem)] font-light tracking-tight text-vein-white';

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

// Hash links (/builders#builder-contact) use <a> so the Builders page's
// hash-scroll effect runs on a full navigation, matching the commercial page.
function CtaLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return href.includes('#')
    ? <a href={href} className={className}>{children}</a>
    : <Link to={href} className={className}>{children}</Link>;
}

export default function ServicePageLayout({ page: s }: { page: ServicePage }) {
  useEffect(() => {
    const cleanupHead = applyPageHead({
      title: s.metaTitle,
      description: s.metaDescription,
      path: s.path,
      ogImage: s.ogImage,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: s.breadcrumbName, path: s.path },
      ],
    });

    // Replace the prerendered schema copies with client-side ones.
    document.getElementById(`${s.idPrefix}-faq-schema-ssr`)?.remove();
    document.getElementById(`${s.idPrefix}-service-schema-ssr`)?.remove();
    const faq = document.createElement('script');
    faq.id = `${s.idPrefix}-faq-schema`;
    faq.type = 'application/ld+json';
    faq.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    });
    const svc = document.createElement('script');
    svc.id = `${s.idPrefix}-service-schema`;
    svc.type = 'application/ld+json';
    svc.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.schema.name,
      serviceType: s.schema.serviceType,
      url: SITE + s.path,
      provider: [{ '@id': `${SITE}/#rogers` }, { '@id': `${SITE}/#bryant` }],
      areaServed: { '@type': 'State', name: 'Arkansas' },
      description: s.intro,
    });
    document.head.appendChild(faq);
    document.head.appendChild(svc);
    return () => {
      cleanupHead();
      faq.remove();
      svc.remove();
    };
  }, [s]);

  return (
    <div className="min-h-screen bg-obsidian antialiased">
      <nav className="fixed top-0 inset-x-0 z-50 bg-obsidian/80 backdrop-blur-xl border-b border-stone-gold/10 px-6 h-14 flex items-center justify-between" aria-label="Site navigation">
        <Link to="/" className="font-display text-[16px] font-medium text-stone-gold tracking-tight no-underline">Countertop World</Link>
        <div className="flex items-center gap-6">
          <Link to="/builders" className="hidden sm:inline text-[13px] text-cool-gray hover:text-vein-white transition-colors no-underline">Builders</Link>
          <Link to="/areas" className="hidden sm:inline text-[13px] text-cool-gray hover:text-vein-white transition-colors no-underline">Service Areas</Link>
          <CtaLink href={s.nav.href} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-[6px] text-[12px] font-medium tracking-wide bg-stone-gold text-obsidian hover:bg-stone-gold-light transition-all duration-500 no-underline">{s.nav.label}</CtaLink>
        </div>
      </nav>

      <header className="pt-28 pb-16 px-6 text-center bg-granite border-b border-stone-gold/10">
        <span className="inline-block font-mono text-[10px] tracking-[4px] uppercase text-stone-gold bg-stone-gold/10 border border-stone-gold/20 px-3.5 py-1 rounded-[6px] mb-5">{s.kicker}</span>
        <h1 className="font-display text-[clamp(2rem,5vw,3.5rem)] font-light tracking-tight text-vein-white mb-5 max-w-[900px] mx-auto leading-tight">{s.h1}</h1>
        <p className="text-[16px] text-cool-gray font-light max-w-[680px] mx-auto leading-relaxed">{s.intro}</p>
      </header>

      <main id="main-content" className="max-w-[900px] mx-auto px-6 py-16">
        <section aria-labelledby={`${s.idPrefix}-cards-heading`} className="mb-16">
          <h2 id={`${s.idPrefix}-cards-heading`} className={`${h2Cls} mb-8`}>{s.cardsHeading}</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 list-none p-0 m-0">
            {s.cards.map((t) => (
              <li key={t.title} className="p-5 rounded-[8px] border border-stone-gold/10 bg-granite/40">
                <h3 className="text-[16px] text-vein-white font-medium tracking-tight mb-1.5">{t.title}</h3>
                <p className="text-[14px] text-cool-gray font-light leading-relaxed">{t.desc}</p>
              </li>
            ))}
          </ul>
          {s.cardsNote && <p className="text-[14px] text-cool-gray font-light leading-relaxed mt-6">{s.cardsNote}</p>}
        </section>

        {s.sections.map((sec, i) => (
          <section key={sec.heading} aria-labelledby={`${s.idPrefix}-s${i}`} className="mb-16">
            <h2 id={`${s.idPrefix}-s${i}`} className={`${h2Cls} mb-6`}>{sec.heading}</h2>
            {sec.paragraphs.map((p, j) => (
              <p key={j} className="text-[15px] md:text-[16px] text-cool-gray font-light leading-relaxed mb-5 last:mb-0"><Inline text={p} /></p>
            ))}
          </section>
        ))}

        <section aria-labelledby={`${s.idPrefix}-locations-heading`} className="mb-16">
          <h2 id={`${s.idPrefix}-locations-heading`} className={`${h2Cls} mb-4`}>{s.locationsHeading}</h2>
          <p className="text-[15px] text-cool-gray font-light leading-relaxed mb-8">{s.locationsIntro}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SERVICE_LOCATIONS.map((l) => (
              <div key={l.name} className="p-6 rounded-[8px] border border-stone-gold/10 bg-granite/40">
                <h3 className="font-display text-[20px] text-vein-white font-medium tracking-tight mb-4">{l.name}</h3>
                <address className="not-italic">
                <p className="flex items-start gap-2.5 text-[14px] text-cool-gray font-light mb-2"><MapPin size={14} className="text-stone-gold/70 mt-1 flex-shrink-0" aria-hidden="true" />{l.address}</p>
                <p className="flex items-center gap-2.5 text-[14px] text-cool-gray font-light mb-2"><Clock size={14} className="text-stone-gold/70 flex-shrink-0" aria-hidden="true" />{l.hours}</p>
                <p className="flex items-center gap-2.5 text-[14px] mb-4"><Phone size={14} className="text-stone-gold/70 flex-shrink-0" aria-hidden="true" /><a href={l.phoneHref} className="text-vein-white font-medium hover:text-stone-gold transition-colors no-underline">{l.phone}</a></p>
                </address>
                <Link to={l.areaPath} className="inline-flex items-center gap-1.5 text-[13px] text-stone-gold/80 hover:text-stone-gold transition-colors no-underline">About this location <ArrowRight size={13} aria-hidden="true" /></Link>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby={`${s.idPrefix}-faq-heading`} className="mb-16">
          <h2 id={`${s.idPrefix}-faq-heading`} className={`${h2Cls} mb-6`}>{s.faqHeading}</h2>
          {s.faq.map((f) => (
            <div key={f.q} className="border-b border-stone-gold/15 py-5">
              <h3 className="text-[15px] font-medium text-vein-white mb-2">{f.q}</h3>
              <p className="text-[14px] text-cool-gray leading-relaxed">{f.a}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby={`${s.idPrefix}-cta-heading`} className="text-center border-t border-stone-gold/10 pt-12">
          <h2 id={`${s.idPrefix}-cta-heading`} className={`${h2Cls} mb-4`}>{s.ctaHeading}</h2>
          <p className="text-[15px] text-cool-gray font-light mb-8 max-w-[560px] mx-auto">{s.ctaText}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <CtaLink href={s.ctaPrimary.href} className="inline-flex items-center gap-2 px-8 py-3.5 rounded-[6px] text-[14px] tracking-wide font-medium bg-stone-gold text-obsidian border border-stone-gold hover:bg-stone-gold-light transition-all duration-500 no-underline">
              {s.ctaPrimary.label} <ArrowRight size={14} aria-hidden="true" />
            </CtaLink>
            {s.ctaSecondary && (
              <CtaLink href={s.ctaSecondary.href} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[6px] text-[14px] font-medium border border-stone-gold/25 text-cool-gray hover:border-stone-gold/50 hover:text-vein-white transition-all duration-500 no-underline">
                {s.ctaSecondary.label}
              </CtaLink>
            )}
            {SERVICE_LOCATIONS.map((l) => (
              <a key={l.phone} href={l.phoneHref} className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[6px] text-[14px] font-medium border border-stone-gold/25 text-cool-gray hover:border-stone-gold/50 hover:text-vein-white transition-all duration-500 no-underline">
                {l.name.split(' — ')[0]} {l.phone}
              </a>
            ))}
          </div>
          <p className="text-[13px] text-cool-gray/80 font-light mt-8"><Inline text={s.ctaFootnote} /></p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
