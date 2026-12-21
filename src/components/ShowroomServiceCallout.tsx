import { CENTRAL_SHOWROOM_SERVICE as P } from '@/data/cityPages';

// Owner-approved Bryant white-glove / private appointment callout (Central
// Arkansas pages). The CTA scrolls to the page's existing lead form; staff
// confirm the time. No booking calendar or guaranteed availability implied.
export default function ShowroomServiceCallout() {
  return (
    <section aria-labelledby="showroom-service-heading" className="py-20 md:py-24 px-6 lg:px-10 bg-obsidian">
      <div className="max-w-[800px] mx-auto rounded-[12px] border border-stone-gold/25 bg-granite/60 px-6 py-7 md:px-8">
        <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-3">{P.kicker}</p>
        <h2 id="showroom-service-heading" className="font-display text-[clamp(1.4rem,3vw,2rem)] font-light text-vein-white tracking-tight leading-tight mb-4">{P.heading}</h2>
        <p className="text-[16px] text-vein-white font-light leading-relaxed mb-3">{P.body}</p>
        <p className="text-[15px] text-cool-gray font-light leading-relaxed mb-2">{P.howTo}</p>
        <p className="text-[14px] text-cool-gray font-light leading-relaxed mb-6">{P.hours}</p>
        <a
          href={P.anchor}
          onClick={(e) => {
            const target = document.getElementById(P.anchor.slice(1));
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.setTimeout(() => (document.getElementById('c-name') as HTMLInputElement | null)?.focus({ preventScroll: true }), 600);
          }}
          className="inline-flex items-center px-7 py-3.5 rounded-[6px] text-[14px] font-medium bg-stone-gold text-obsidian hover:bg-stone-gold-light transition-all duration-500 no-underline"
        >
          {P.cta}
        </a>
      </div>
    </section>
  );
}
