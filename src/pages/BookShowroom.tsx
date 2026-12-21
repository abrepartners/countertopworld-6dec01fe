import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';
import { ArrowLeft, MapPin, Clock } from 'lucide-react';
import { applyPageHead } from '../lib/pageHead';
import { appendAttributionToUrl } from '../lib/attribution';
import { trackBookingComplete } from '../lib/tracking';
import VisitPicker, { CallLine, VisitHeading, visitBody } from '../components/VisitPicker';

// GoHighLevel calendar widgets. Three options total — Bryant splits into a
// weekday round-robin and a Saturday-only calendar owned by David, since
// GHL can't do per-member day restrictions in a single round robin.
type CalConfig = {
  id: string;
  title: string;
  hours: string;
  address: string;
};

const CALENDARS = {
  bryant_weekday: {
    id: '7ITzPxNAzfzVzHoYDm5G',
    title: 'Weekdays · Team Consultation',
    hours: 'Mon–Fri 8am–5pm',
    address: '26096 Interstate 30, Bryant, AR 72022',
  },
  bryant_saturday: {
    id: 'lqA2vLmq9ao8E1vPdVt0',
    title: 'Saturday · With David',
    hours: 'By appointment only',
    address: '26096 Interstate 30, Bryant, AR 72022',
  },
  rogers: {
    id: 'nr2uPqa8ofKqFcSXjhsN',
    title: 'Rogers · With David',
    hours: 'By appointment',
    address: '1706 W Commerce Dr, Rogers, AR 72756',
  },
} as const satisfies Record<string, CalConfig>;

type Location = 'bryant' | 'rogers';
type BryantSub = 'bryant_weekday' | 'bryant_saturday';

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
  const [location, setLocation] = useState<Location>('bryant');
  const bryantSub: BryantSub = 'bryant_weekday'; // Saturday option removed 2026-08-27 per Thomas

  useEffect(() => {
    // Fire the pixel Lead (+ Schedule breadcrumb) only when a booking is
    // actually completed inside the GHL calendar iframe. The widget posts
    // ["set-sticky-contacts", "_ud", <contact JSON>, locationId, fingerprint]
    // to the parent page from its submission-success handler — verified
    // empirically 2026-08-27: this message does NOT fire on widget load, slot
    // selection, or reaching the form step, only after a successful submit.
    let leadFired = false;
    const onWidgetMessage = (e: MessageEvent) => {
      if (leadFired) return;
      if (!/https:\/\/([a-z0-9-]+\.)*(leadconnectorhq\.com|msgsndr\.com)$/.test(e.origin)) return;
      const d = e.data;
      if (!Array.isArray(d) || d[0] !== 'set-sticky-contacts') return;
      // Require actual contact details in the payload as a second guard.
      try {
        const contact = typeof d[2] === 'string' ? JSON.parse(d[2]) : d[2];
        if (!contact || (!contact.email && !contact.phone && !contact.full_name)) return;
      } catch {
        return;
      }
      leadFired = true;
      trackBookingComplete();
    };
    window.addEventListener('message', onWidgetMessage);

    const cleanup = applyPageHead({
      title: 'Book a Showroom Visit — Countertop World',
      description:
        'Schedule a showroom visit at Countertop World in Bryant or Rogers, Arkansas. Pick a time that works — no phone tag.',
      path: '/book',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Book a Visit', path: '/book' },
      ],
    });
    return () => {
      window.removeEventListener('message', onWidgetMessage);
      cleanup();
    };
  }, []);

  const activeKey = location === 'bryant' ? bryantSub : 'rogers';
  const cal = CALENDARS[activeKey];

  // Append captured marketing attribution (gclid, utm_*, fbclid, etc.) to the
  // GHL calendar widget URL. GHL stores these on the resulting contact/opportunity
  // which feeds Google Ads offline conversion import via GHL's native integration.
  const iframeSrc = useMemo(
    () => appendAttributionToUrl(`https://api.leadconnectorhq.com/widget/booking/${cal.id}`),
    [cal.id],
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

        <header className="mb-12">
          <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Schedule</p>
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-light tracking-tight leading-[1.05] mb-6">
            Book a showroom visit.
          </h1>
          <p className="text-[17px] text-cool-gray font-light leading-relaxed max-w-2xl">
            Pick a time that works and one of our specialists will walk you through slabs, finishes, and edge profiles in person.
            Bring measurements, photos, or inspiration — the more we know, the better we can guide you.
          </p>
        </header>

        {/* Location tabs */}
        <div className="flex flex-wrap gap-3 mb-4" role="tablist" aria-label="Choose a location">
          {([
            { key: 'bryant', label: 'Bryant · Central Arkansas' },
            { key: 'rogers', label: 'Rogers · Northwest Arkansas' },
          ] as const).map((t) => {
            const isActive = location === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={isActive}
                onClick={() => setLocation(t.key)}
                className={`px-5 py-2.5 rounded-[6px] text-[13px] tracking-wide transition-all duration-500 border ${
                  isActive
                    ? 'border-stone-gold bg-stone-gold text-obsidian'
                    : 'border-stone-gold/20 text-cool-gray hover:border-stone-gold/40 hover:text-vein-white'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>


        {location === 'rogers' && <div className="mb-8" />}

        <div className="mb-8 flex flex-col sm:flex-row gap-6 text-[13px] text-cool-gray font-light">
          <span className="inline-flex items-center gap-2">
            <MapPin size={14} className="text-stone-gold/60" />
            {cal.address}
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock size={14} className="text-stone-gold/60" />
            {cal.hours}
          </span>
        </div>

        <div className="rounded-lg border border-stone-gold/10 bg-granite/40 overflow-hidden">
          <iframe
            key={cal.id}
            src={iframeSrc}
            title={`Book — ${cal.title}`}
            loading="lazy"
            style={{ width: '100%', border: 'none', minHeight: '900px' }}
          />
        </div>

        <p className="mt-10 text-[12px] font-mono text-cool-gray tracking-[2px] uppercase text-center">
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
