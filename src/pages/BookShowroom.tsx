import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';
import { ArrowLeft } from 'lucide-react';
import { applyPageHead } from '../lib/pageHead';
import BookingForm from '../components/BookingForm';
import VisitPicker, { CallLine, VisitHeading, visitBody } from '../components/VisitPicker';

// Links in our follow-up emails: /book?t=<who>&s=<time they tapped, in seconds>.
function emailedPick() {
  if (typeof window === 'undefined') return undefined;
  const q = new URLSearchParams(window.location.search);
  const token = q.get('t');
  if (!token) return undefined;
  const s = Number(q.get('s'));
  return { token, start: s > 0 ? new Date(s * 1000).toISOString() : undefined };
}

export default function BookShowroom() {
  const [pick] = useState(emailedPick);

  useEffect(
    () =>
      applyPageHead({
        title: 'Book a Showroom Visit — Countertop World',
        description:
          'Schedule a showroom visit at Countertop World in Bryant or Rogers, Arkansas. Pick a time that works — no phone tag.',
        path: '/book',
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Book a Visit', path: '/book' },
        ],
      }),
    [],
  );

  if (pick) {
    return (
      <>
      <main className="min-h-[80vh] bg-obsidian text-vein-white px-6 py-20 md:py-28">
        <VisitPicker
          token={pick.token}
          preselected={pick.start}
          intro={(showroom) => (
            <>
              <VisitHeading>{pick.start ? 'Confirm your time.' : 'Pick your time.'}</VisitHeading>
              {showroom && <p className={`${visitBody} mb-6`}>Countertop World, {showroom} showroom</p>}
            </>
          )}
          footer={(showroom) => <CallLine showroom={showroom} />}
        />
      </main>
      <SiteFooter />
      </>
    );
  }

  return (
    <>
    <main className="min-h-screen bg-obsidian text-vein-white">
      <div className="max-w-[1100px] mx-auto px-6 lg:px-10 py-16 md:py-24">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[12px] font-mono text-stone-gold tracking-[3px] uppercase hover:text-stone-gold-light transition-colors mb-10"
        >
          <ArrowLeft size={14} />
          Back to home
        </Link>

        <header className="before-sent mb-12">
          <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Schedule</p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-light tracking-tight leading-[1.05] mb-6">
            Book a showroom visit.
          </h1>
          <p className="text-[17px] text-cool-gray font-light leading-relaxed max-w-2xl">
            Tell us a little about your project, then pick a time. Your specialist will be ready to walk you through
            slabs, finishes and edge profiles in person.
          </p>
        </header>

        <BookingForm />

        <p className="before-sent mt-10 text-[12px] font-mono text-cool-gray tracking-[2px] uppercase text-center">
          Prefer to call?{' '}
          <a href="tel:+15014818117" className="text-stone-gold hover:text-stone-gold-light transition-colors">(501) 481-8117</a>
          {' · '}
          <a href="tel:+14799009119" className="text-stone-gold hover:text-stone-gold-light transition-colors">(479) 900-9119</a>
        </p>
      </div>
    </main>
    <SiteFooter />
    </>
  );
}
