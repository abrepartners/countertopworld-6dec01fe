import { useEffect, useMemo } from 'react';
import { appendAttributionToUrl } from '../lib/attribution';
import { trackBookingComplete } from '../lib/tracking';

/**
 * The CRM booking calendar for one showroom, with the ad tags kept. It counts a
 * booking only when the calendar reports a finished one: the same message and
 * the same checks as /book (see the notes in BookShowroom.tsx).
 */
export default function ShowroomCalendar({ calendarId, showroom, title, className }: {
  calendarId: string;
  showroom: 'bryant' | 'rogers';
  title: string;
  className?: string;
}) {
  useEffect(() => {
    let counted = false;
    const onMessage = (e: MessageEvent) => {
      if (counted) return;
      if (!/^https:\/\/([a-z0-9-]+\.)*(leadconnectorhq\.com|msgsndr\.com)$/.test(e.origin)) return;
      if (!Array.isArray(e.data) || e.data[0] !== 'set-sticky-contacts') return;
      try {
        const contact = typeof e.data[2] === 'string' ? JSON.parse(e.data[2]) : e.data[2];
        if (!contact || (!contact.email && !contact.phone && !contact.full_name)) return;
      } catch {
        return;
      }
      counted = true;
      trackBookingComplete(showroom);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [showroom]);

  const src = useMemo(
    () => appendAttributionToUrl(`https://api.leadconnectorhq.com/widget/booking/${calendarId}`),
    [calendarId],
  );

  return <iframe src={src} title={title} className={className} />;
}
