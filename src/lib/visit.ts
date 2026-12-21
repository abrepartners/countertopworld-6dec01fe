// Showroom visits: the rules shared by the website and the /api functions.
// Dependency-free on purpose. If the showrooms move to another scheduling
// system, api/_calendar.ts is the only file that talks to it; this one stays.

export type ShowroomKey = 'Bryant' | 'Rogers';

export const SHOWROOMS: Record<
  ShowroomKey,
  { street: string; city: string; phone: string; tel: string; calendarUrl: string; lastStart?: string }
> = {
  Bryant: {
    street: '26096 Interstate 30',
    city: 'Bryant, AR 72022',
    phone: '(501) 481-8117',
    tel: '+15014818117',
    // The CRM's own booking page. Only a spare, for when our open times can't load.
    calendarUrl: 'https://api.leadconnectorhq.com/widget/booking/7ITzPxNAzfzVzHoYDm5G',
  },
  Rogers: {
    street: '1706 W Commerce Dr',
    city: 'Rogers, AR 72756',
    phone: '(479) 900-9119',
    tel: '+14799009119',
    calendarUrl: 'https://api.leadconnectorhq.com/widget/booking/nr2uPqa8ofKqFcSXjhsN',
    // The Rogers team wraps up at 4:30, so the last 30 minute visit starts at 4:00.
    lastStart: '16:00',
  },
};

const TZ = 'America/Chicago';

// Days nobody is calling leads. Dec 25 is confirmed; New Year's Day is assumed.
const CLOSED_DAYS = new Set(['2026-12-25', '2027-01-01']);

type CentralParts = { date: string; minutes: number; weekday: number };

function central(d: Date): CentralParts {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', weekday: 'short',
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    minutes: Number(p.hour) * 60 + Number(p.minute),
    weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday!),
  };
}

const OPEN = 8 * 60;
// Showrooms close at 5:00. A lead after 4:45 can't be called within 15 minutes.
const LAST_QUICK_CALL = 16 * 60 + 45;

const isWorkday = (c: CentralParts) => c.weekday >= 1 && c.weekday <= 5 && !CLOSED_DAYS.has(c.date);

/** "within 15 minutes", or when the showroom next opens: "when we open, Tuesday at 8:00 AM". */
export function callPromise(now: Date = new Date()): string {
  const c = central(now);
  if (isWorkday(c) && c.minutes >= OPEN && c.minutes < LAST_QUICK_CALL) return 'within 15 minutes';
  if (isWorkday(c) && c.minutes < OPEN) return 'when we open, today at 8:00 AM';
  for (let i = 1; i <= 10; i++) {
    const day = new Date(now.getTime() + i * 864e5);
    if (!isWorkday(central(day))) continue;
    const name = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' }).format(day);
    return `when we open, ${name} at 8:00 AM`;
  }
  return 'when we open';
}

/** Drops starts later than the showroom's last visit of the day. */
export function withinHours(showroom: ShowroomKey, slots: string[]): string[] {
  const last = SHOWROOMS[showroom].lastStart;
  if (!last) return slots;
  const [h, m] = last.split(':').map(Number);
  return slots.filter((s) => central(new Date(s)).minutes <= h! * 60 + m!);
}

/**
 * Three times worth choosing between: the soonest, the soonest in the other
 * half of the day, and one more that is at least 90 minutes from both.
 */
export function pickThree(slots: string[]): string[] {
  const all = [...slots].sort((a, b) => Date.parse(a) - Date.parse(b));
  if (all.length <= 3) return all;
  const noon = (s: string) => central(new Date(s)).minutes >= 12 * 60;
  const apart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) >= 90 * 6e4;
  const picks = [all[0]!];
  const other = all.find((s) => noon(s) !== noon(picks[0]!));
  if (other) picks.push(other);
  for (const s of all) if (picks.length < 3 && picks.every((p) => apart(p, s))) picks.push(s);
  for (const s of all) if (picks.length < 3 && !picks.includes(s)) picks.push(s);
  return picks.sort((a, b) => Date.parse(a) - Date.parse(b));
}

const fmt = (o: Intl.DateTimeFormatOptions) => (iso: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...o }).format(new Date(iso));

export const dayKey = (iso: string) => central(new Date(iso)).date;
export const shortDay = fmt({ weekday: 'short', month: 'short', day: 'numeric' });
export const longDay = fmt({ weekday: 'long', month: 'long', day: 'numeric' });
export const clock = fmt({ hour: 'numeric', minute: '2-digit' });
export const slotLabel = (iso: string) => `${shortDay(iso)} · ${clock(iso)}`;
