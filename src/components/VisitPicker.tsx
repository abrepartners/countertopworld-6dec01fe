import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { SHOWROOMS, clock, dayKey, longDay, shortDay, slotLabel, type ShowroomKey } from '../lib/visit';
import { appendAttributionToUrl } from '../lib/attribution';
import { trackVisitBooked } from '../lib/tracking';

type Times = { showroom: ShowroomKey; offers: string[]; all: string[]; dry_run?: boolean };
type State =
  | { step: 'loading' }
  | { step: 'pick' }
  | { step: 'unavailable'; showroom?: ShowroomKey } // times couldn't load, or none are open
  | { step: 'link' } // the emailed link is too old or incomplete
  | { step: 'already' }
  | { step: 'booked'; start: string; rep: string };

const goldBtn =
  'block w-full rounded-[6px] bg-stone-gold text-obsidian text-[15px] font-medium px-6 py-3.5 text-center hover:bg-stone-gold-light transition-colors duration-300 disabled:opacity-60 disabled:cursor-default';
const quiet = 'text-[14px] text-stone-gold hover:text-stone-gold-light underline underline-offset-4 transition-colors';
const body = 'text-[16px] text-cool-gray font-light leading-relaxed';

function Heading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: false }); }, []);
  return (
    <h3 ref={ref} tabIndex={-1} className="font-display text-[34px] text-vein-white font-light tracking-tight leading-tight mb-4 outline-none scroll-mt-28">
      {children}
    </h3>
  );
}

/** Test sites only: say plainly that nothing is real, and show what an email button opens. */
function PreviewNote({ token, slot }: { token: string; slot?: string }) {
  return (
    <p className="mt-7 rounded-[6px] border border-dashed border-stone-gold/40 px-4 py-3 text-[13px] text-cool-gray">
      Preview only. Nothing is sent or booked.{' '}
      {slot && <a className="text-stone-gold underline" href={`/book?t=${token}&s=${Date.parse(slot) / 1000}`}>See what an email button opens</a>}
    </p>
  );
}

/** Spare way to book when our own times can't load: the calendar's own page. */
export function SpareCalendar({ showroom }: { showroom?: ShowroomKey }) {
  const rooms = showroom ? [showroom] : (Object.keys(SHOWROOMS) as ShowroomKey[]);
  return (
    <div className="flex flex-col gap-3 mt-2 mb-5">
      {rooms.map((r) => (
        <a key={r} href={appendAttributionToUrl(SHOWROOMS[r].calendarUrl)} className={`${goldBtn} no-underline`}>
          {showroom ? 'Pick a time' : `Pick a time in ${r}`}
        </a>
      ))}
    </div>
  );
}

export function CallLine({ showroom }: { showroom: ShowroomKey }) {
  const r = SHOWROOMS[showroom];
  return <>Or call us: <a href={`tel:${r.tel}`} className="text-stone-gold hover:text-stone-gold-light">{r.phone}</a></>;
}

/**
 * Live open times for one person, booked with one tap.
 * `token` says who they are and which showroom; `preselected` is the time they
 * tapped in an email, which still needs a confirming tap here (mail scanners
 * open links, so opening one must never book).
 */
export default function VisitPicker({ token, intro, preselected, footer }: {
  token: string;
  intro: (showroom: ShowroomKey | undefined) => ReactNode;
  preselected?: string;
  footer?: (showroom: ShowroomKey) => ReactNode;
}) {
  const [state, setState] = useState<State>({ step: 'loading' });
  const [times, setTimes] = useState<Times>();
  const [busy, setBusy] = useState<string>();
  const [notice, setNotice] = useState('');
  const [chosen, setChosen] = useState(preselected);
  const [day, setDay] = useState<string>();

  useEffect(() => {
    let live = true;
    fetch(`/api/slots?t=${encodeURIComponent(token)}`)
      .then(async (r) => ({ status: r.status, d: await r.json() }))
      .then(({ status, d }) => {
        if (!live) return;
        if (status === 401) return setState({ step: 'link' });
        if (!d.ok) return setState({ step: 'unavailable', showroom: d.showroom });
        setTimes(d);
        const still = preselected && d.all.some((s: string) => Date.parse(s) === Date.parse(preselected));
        if (preselected && !still) { setChosen(undefined); setNotice('That time was just taken. These are open:'); }
        setState(d.all.length ? { step: 'pick' } : { step: 'unavailable', showroom: d.showroom });
      })
      .catch(() => live && setState({ step: 'unavailable' }));
    return () => { live = false; };
  }, [token, preselected]);

  const book = useCallback(async (start: string) => {
    setBusy(start);
    setNotice('');
    try {
      const r = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, start }),
      });
      const d = await r.json();
      if (d.status === 'booked') {
        if (!d.dry_run) trackVisitBooked(d.showroom.toLowerCase() as 'bryant' | 'rogers');
        setState({ step: 'booked', start: d.start, rep: d.rep });
      } else if (d.status === 'taken') {
        setTimes((t) => t && { ...t, offers: d.offers, all: d.all });
        setChosen(undefined);
        setNotice(d.all.length ? 'That time was just taken. These are open:' : '');
        if (!d.all.length) setState({ step: 'unavailable', showroom: d.showroom });
      } else if (d.status === 'already') setState({ step: 'already' });
      else if (d.status === 'link') setState({ step: 'link' });
      else setNotice('That didn’t go through. Please try again, or call us.');
    } catch {
      setNotice('That didn’t go through. Please try again, or call us.');
    }
    setBusy(undefined);
  }, [token]);

  const showroom = times?.showroom;
  const room = showroom && SHOWROOMS[showroom];

  if (state.step === 'booked' && room) {
    return (
      <div className="text-center max-w-md mx-auto animate-fade-in" role="status">
        <Heading>You’re booked.</Heading>
        <p className="text-[20px] text-stone-gold leading-snug mb-5">
          {longDay(state.start)}<br />{clock(state.start)} with {state.rep}
        </p>
        <p className={`${body} mb-5`}>{room.street}<br />{room.city}</p>
        <p className={`${body} mb-5`}>Plan on about 30 minutes. Bring measurements, photos or ideas if you have them.</p>
        <p className="text-[14px] text-cool-gray font-light">
          We just emailed you the details, with links to change or cancel.
        </p>
        {times?.dry_run && <PreviewNote token={token} />}
      </div>
    );
  }

  if (state.step === 'already') {
    return (
      <div className="text-center max-w-md mx-auto" role="status">
        <Heading>You already have a visit booked.</Heading>
        <p className={body}>The details are in your email. To change it, call{' '}
          {room && <a href={`tel:${room.tel}`} className="text-stone-gold hover:text-stone-gold-light">{room.phone}</a>}.</p>
      </div>
    );
  }

  if (state.step === 'link') {
    return (
      <div className="text-center max-w-md mx-auto" role="status">
        <Heading>That link has expired.</Heading>
        <p className={`${body} mb-7`}>Pick a time on our calendar and we’ll see you there.</p>
        <a href="/book" className={goldBtn}>Pick a time</a>
      </div>
    );
  }

  const days = times ? [...new Set(times.all.map(dayKey))] : [];

  return (
    <div className="text-center max-w-md mx-auto">
      {intro(showroom)}

      {state.step === 'loading' && <p className={`${body} py-6`} role="status">Checking open times…</p>}

      {state.step === 'unavailable' && <SpareCalendar showroom={state.showroom} />}

      {notice && <p role="alert" className="text-[15px] text-vein-white mb-4">{notice}</p>}

      {state.step === 'pick' && times && (chosen ? (
        <>
          <p className="text-[20px] text-stone-gold mb-5">{longDay(chosen)}<br />{clock(chosen)}</p>
          <button type="button" className={goldBtn} disabled={!!busy} onClick={() => book(chosen)}>
            {busy ? 'Booking…' : 'Confirm this time'}
          </button>
          <button type="button" className={`${quiet} mt-5`} onClick={() => setChosen(undefined)}>See other times</button>
        </>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {times.offers.map((s) => (
              <button key={s} type="button" className={goldBtn} disabled={!!busy} onClick={() => book(s)}>
                {busy === s ? 'Booking…' : slotLabel(s)}
              </button>
            ))}
          </div>
          {times.all.length > times.offers.length && !day && (
            <button type="button" className={`${quiet} mt-5`} onClick={() => setDay(days[0])}>See more times</button>
          )}
          {day && (
            <div className="mt-7 text-left">
              <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Day">
                {days.map((d) => (
                  <button key={d} type="button" aria-pressed={d === day} onClick={() => setDay(d)}
                    className={`px-3.5 py-2.5 rounded-[6px] text-[13px] border transition-colors ${d === day ? 'border-stone-gold text-stone-gold' : 'border-stone-gold/20 text-cool-gray hover:text-vein-white'}`}>
                    {shortDay(times.all.find((s) => dayKey(s) === d)!)}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {times.all.filter((s) => dayKey(s) === day).map((s) => (
                  <button key={s} type="button" disabled={!!busy} onClick={() => book(s)} aria-label={slotLabel(s)}
                    className="py-3 rounded-[6px] text-[14px] border border-stone-gold/30 text-vein-white hover:bg-stone-gold hover:text-obsidian transition-colors disabled:opacity-60">
                    {busy === s ? '…' : clock(s)}
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      ))}

      {showroom && footer && <p className="mt-7 text-[14px] text-cool-gray font-light leading-relaxed">{footer(showroom)}</p>}
      {times?.dry_run && <PreviewNote token={token} slot={preselected ? undefined : times.offers[0]} />}
    </div>
  );
}

export { Heading as VisitHeading, body as visitBody };
