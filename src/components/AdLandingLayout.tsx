import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, MapPin, Phone } from 'lucide-react';
import SiteFooter from './SiteFooter';
import ShowroomCalendar from './ShowroomCalendar';
import SmsConsent from './SmsConsent';
import FormAdNotice from './FormAdNotice';
import { landingStyles as s } from './landingStyles';
import { getProjectPhotos, HERO_PHOTO_CAPTION } from '../data/cityPhotos';
import type { LandingPage } from '../data/landingPages';
import { ROGERS_BOOK_PATH } from '../lib/bookPath';
import { applyPageHead } from '../lib/pageHead';
import { submitLead } from '../lib/lead';
import { trackLead } from '../lib/tracking';
import { telHref } from '../lib/utils';

const field =
  'w-full bg-transparent border-b border-stone-gold/25 py-3.5 text-[16px] text-vein-white font-light placeholder:text-cool-gray/70 outline-none focus:border-stone-gold transition-colors duration-300';

function QuestionForm({ page }: { page: LandingPage }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const data = new FormData(e.currentTarget);
    data.append('clientType', 'Homeowner');
    data.append('preferredLocation', page.calendar.preferredLocation);
    data.append('source_city', page.region);
    const { ok, eventId } = await submitLead(data, 'city');
    if (ok) trackLead({ eventId });
    setStatus(ok ? 'sent' : 'error');
  };

  if (status === 'sent') {
    return (
      <div role="status">
        <h3 className="font-display text-[28px] text-vein-white font-light tracking-tight mb-3">Thank you. We have your question.</h3>
        <p className={s.text}>
          Our {page.calendar.preferredLocation} team will get back to you. Want to talk now? Call{' '}
          <a href={telHref(page.showroom.phone)} className="text-stone-gold underline underline-offset-4">{page.showroom.phone}</a>.
        </p>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
      <div className="grid sm:grid-cols-2 gap-5 sm:gap-8">
        <div><label htmlFor="ad-name" className="sr-only">Name</label><input id="ad-name" name="name" type="text" autoComplete="name" placeholder="Name" required className={field} /></div>
        <div><label htmlFor="ad-phone" className="sr-only">Phone</label><input id="ad-phone" name="phone" type="tel" autoComplete="tel" placeholder="Phone (optional)" className={field} /></div>
      </div>
      <div><label htmlFor="ad-email" className="sr-only">Email</label><input id="ad-email" name="email" type="email" autoComplete="email" placeholder="Email" required className={field} /></div>
      <div><label htmlFor="ad-details" className="sr-only">Your question</label><textarea id="ad-details" name="details" rows={3} placeholder="Your question, or a few words about the project" required className={`${field} resize-none`} /></div>
      <SmsConsent />
      <div>
        <button type="submit" disabled={status === 'sending'} className={`${s.primaryButton} w-full sm:w-auto disabled:opacity-60`}>
          {status === 'sending' ? 'Sending…' : 'Send my question'}
        </button>
      </div>
      <FormAdNotice />
      {status === 'error' && (
        <p role="alert" className="text-[14px] text-vein-white">
          That didn’t go through. Please try again, or call{' '}
          <a href={telHref(page.showroom.phone)} className="underline">{page.showroom.phone}</a>.
        </p>
      )}
    </form>
  );
}

export default function AdLandingLayout({ page }: { page: LandingPage }) {
  const { calendar, showroom } = page;

  useEffect(() => {
    const cleanupHead = applyPageHead({
      title: page.metaTitle,
      description: page.metaDescription,
      path: page.path,
    });
    // Ad pages stay out of search results (see src/data/landingPages.ts).
    document.getElementById('landing-robots-ssr')?.remove();
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, follow';
    document.head.appendChild(robots);
    return () => { cleanupHead(); robots.remove(); };
  }, [page]);

  const scrollToCalendar = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const phoneLink = (className: string, label = showroom.phone) => (
    <a href={telHref(showroom.phone)} className={className}><Phone size={16} aria-hidden="true" /> {label}</a>
  );

  return (
    <div className={s.shell}>
      {/* No menu on purpose: the page has two jobs, book a visit or call. */}
      <header className={s.header}>
        <div className={s.headerInner}>
          <Link to="/" className={s.logo}>Countertop World</Link>
          {phoneLink(s.headerPhone)}
        </div>
      </header>

      <main id="main-content">
        <section aria-labelledby="landing-h1" className={s.heroSection}>
          <div className={s.heroGrid}>
            <div className={s.heroText}>
              <p className={s.kicker}>{page.kicker}</p>
              <h1 id="landing-h1" className={s.h1}>{page.h1} <span className={s.h1Accent}>{page.h1Accent}</span></h1>
              <p className={s.lead}>{page.lead}</p>
              <ul className={s.points}>
                {page.points.map((p) => (
                  <li key={p} className={s.point}><Check size={18} className="text-stone-gold mt-0.5 shrink-0" aria-hidden="true" />{p}</li>
                ))}
              </ul>
              <div className={s.buttons}>
                <a href="#book" onClick={scrollToCalendar} className={s.primaryButton}>Book a visit <ArrowRight size={16} aria-hidden="true" /></a>
                {phoneLink(s.phoneButton, `Call ${showroom.phone}`)}
              </div>
            </div>

            <div id="book" className={s.calendarCard}>
              <div className={s.calendarHead}>
                <h2 className="text-[19px] text-vein-white font-medium tracking-tight mb-1">{calendar.heading}</h2>
                <p className="text-[14px] text-cool-gray font-light">Add your details, then pick a day and time.</p>
              </div>
              <ShowroomCalendar calendarId={calendar.id} showroom={calendar.showroom} title={calendar.heading} className={s.calendarFrame} />
            </div>

            <div className={s.showroomPhotos}>
              {page.showroomPhotos.map((p) => (
                <img key={p.src800} src={p.src800} srcSet={`${p.src800} 800w, ${p.src1600} 1600w`} sizes={s.photoSizes} width={p.w} height={p.h} decoding="async" alt={p.alt} className={s.photo} />
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="landing-work" className={s.sectionAlt}>
          <div className={s.inner}>
            <h2 id="landing-work" className={s.h2}>{HERO_PHOTO_CAPTION}.</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {getProjectPhotos(page.projectPhotoIds).map((p, i) => (
                <img key={p.id} src={p.src} srcSet={p.srcSet} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, calc(100vw - 48px)" width={p.width} height={p.height} loading="lazy" decoding="async" alt={p.alt} className={`${s.photo} ${i === 2 ? 'sm:max-lg:hidden' : ''}`} />
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="landing-stone" className={s.section}>
          <div className={s.inner}>
            <h2 id="landing-stone" className={s.h2}>See the stone before you choose.</h2>
            <ul className="list-none p-0 m-0 grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {page.materials.map((m) => (
                <li key={m.name}>
                  <img src={m.img} alt="" loading="lazy" decoding="async" className="block w-full aspect-[4/3] object-cover rounded-[12px] bg-granite mb-4" />
                  <h3 className={s.h3}>{m.name}</h3>
                  <p className={s.text}>{m.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="landing-steps" className={s.sectionAlt}>
          <div className={s.inner}>
            <h2 id="landing-steps" className={s.h2}>How it works.</h2>
            <ol className="list-none p-0 m-0 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              {page.steps.map((step, i) => (
                <li key={step.title} className="border-t border-stone-gold/25 pt-5">
                  <span className="font-display text-[30px] font-light text-stone-gold block mb-2" aria-hidden="true">{i + 1}</span>
                  <h3 className={s.h3}>{step.title}</h3>
                  <p className={s.text}>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="landing-visit" className={s.section}>
          <div className={`${s.inner} grid lg:grid-cols-2 gap-10 lg:gap-16`}>
            <div>
              <h2 id="landing-visit" className={s.h2}>Come see us in {calendar.preferredLocation}.</h2>
              <div className="space-y-4 mb-8">
                <p className={`${s.point}`}><MapPin size={18} className="text-stone-gold mt-0.5 shrink-0" aria-hidden="true" />{showroom.address}</p>
                <p className={`${s.point}`}><Clock size={18} className="text-stone-gold mt-0.5 shrink-0" aria-hidden="true" />{showroom.hours}</p>
              </div>
              <dl className="m-0 max-w-sm">
                {page.drives.map((d) => (
                  <div key={d.from} className="flex justify-between gap-6 py-3 border-t border-stone-gold/15 text-[15px]">
                    <dt className="text-cool-gray font-light">From {d.from}</dt>
                    <dd className="m-0 text-vein-white">{d.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <iframe
              title={`${showroom.name} map`}
              src={`https://www.google.com/maps?q=${showroom.mapQuery}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block w-full h-[320px] lg:h-full lg:min-h-[380px] border-0 rounded-[12px]"
            />
          </div>
        </section>

        <section aria-labelledby="landing-faq" className={s.sectionAlt}>
          <div className={`${s.inner} grid lg:grid-cols-2 gap-14 lg:gap-16`}>
            <div>
              <h2 id="landing-faq" className={s.h2}>Common questions.</h2>
              <dl className="m-0">
                {page.faq.map((f) => (
                  <div key={f.q} className="border-t border-stone-gold/15 py-5">
                    <dt className={s.h3}>{f.q}</dt>
                    <dd className={`m-0 ${s.text}`}>{f.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h2 className={s.h2}>Not ready to book? Ask us.</h2>
              <QuestionForm page={page} />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter bookTo={page.calendar.showroom === 'rogers' ? ROGERS_BOOK_PATH : undefined} />

      <div className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-obsidian/95 border-t border-stone-gold/20 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-3">
        {phoneLink(`${s.phoneButton} !px-3`, 'Call')}
        <a href="#book" onClick={scrollToCalendar} className={`${s.primaryButton} !px-3`}>Book a visit</a>
      </div>
    </div>
  );
}
