declare global {
  interface Window {
    fbq: (...args: unknown[]) => void;
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

export function trackLead(data?: { eventId?: string; value?: number; currency?: string }) {
  if (typeof window === 'undefined') return;

  if (window.fbq) {
    // eventID lets Meta dedupe this browser Pixel Lead against the server-side
    // CAPI Lead fired from /api/lead with the same event_id.
    window.fbq('track', 'Lead', {}, data?.eventId ? { eventID: data.eventId } : undefined);
  }

  if (window.gtag) {
    window.gtag('event', 'generate_lead', {
      value: data?.value ?? 0,
      currency: data?.currency ?? 'USD',
    });
  }
}

// Fired when a booking is actually COMPLETED in the GHL calendar widget on
// /book (detected via the widget's `set-sticky-contacts` postMessage, which it
// sends to the parent page only from its submission-success handler).
//
// Lead is the primary signal — the Meta retail ads optimize to the pixel LEAD
// event. Schedule is kept as a secondary breadcrumb, now fired at the honest
// moment (booking completed, not page load), so the legacy ad set optimizing
// to SCHEDULE also starts receiving real signal until it is migrated to LEAD.
//
// In Google Analytics a booking is one key event, `showroom_schedule`. It does
// not also send `generate_lead` (that is for sent forms), or one booking would
// count as two leads. Total website leads = generate_lead + showroom_schedule.
// The old Google Ads call here is gone: it used the Ads account number, not the
// Google tag (AW-581349491, loaded in index.html), so Ads recorded 0 bookings.
// Ads should import `showroom_schedule` from Analytics, so do not add both.
export function trackBookingComplete(showroom: 'bryant' | 'rogers') {
  if (typeof window === 'undefined') return;

  if (window.fbq) {
    window.fbq('track', 'Lead');
    window.fbq('track', 'Schedule');
  }

  if (window.gtag) {
    window.gtag('event', 'showroom_schedule', { showroom });
  }
}

const PHONE_SHOWROOM: Record<string, string> = {
  '+15014818117': 'bryant',
  '+14799009119': 'rogers',
};

// Counts taps on any phone link, on every page, as `call_link_click`. A tap is
// interest, not a lead, so it never sends generate_lead. The name uses
// underscores because Analytics event names do not allow hyphens.
// /refer and /teams are static pages and carry their own copy of this.
export function trackPhoneTaps() {
  if (typeof document === 'undefined') return;
  document.addEventListener('click', (e) => {
    const link = e.target instanceof Element ? e.target.closest('a[href^="tel:"]') : null;
    if (!link || !window.gtag) return;
    const number = link.getAttribute('href')!.slice(4);
    window.gtag('event', 'call_link_click', { showroom: PHONE_SHOWROOM[number] ?? 'other' });
  }, true);
}

export function trackViewContent(contentName?: string) {
  if (typeof window === 'undefined') return;

  if (window.fbq) {
    window.fbq('track', 'ViewContent', contentName ? { content_name: contentName } : undefined);
  }

  if (window.gtag) {
    window.gtag('event', 'view_item', contentName ? { item_name: contentName } : undefined);
  }
}

// A visit booked by someone whose Lead was already counted when their form went
// through. Counts the visit only, never a second Lead.
//
// Every website booking now starts with a form, so in Google Analytics:
//   website leads = generate_lead, visits booked = showroom_schedule.
// Don't add the two together: a person who books is in both.
// Google Ads imports from Analytics (tag AW-581349491, loaded in index.html).
export function trackVisitBooked(showroom: 'bryant' | 'rogers') {
  if (typeof window === 'undefined') return;
  if (window.fbq) window.fbq('track', 'Schedule');
  if (window.gtag) {
    window.gtag('event', 'showroom_schedule', { showroom });
  }
}
