import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Intent } from './IntentChoice';
import VisitPicker, { CallLine, VisitHeading, visitBody } from './VisitPicker';
import { callPromise, type ShowroomKey } from '../lib/visit';

export type SentLead = { name: string; hasPhone: boolean; intent: Intent; showroom: ShowroomKey; token?: string; at: Date };

/** What a lead sees the moment a form goes through: when we'll call, and open times to book. */
export default function LeadNextStep({ lead }: { lead: SentLead }) {
  const { intent, showroom, token, hasPhone } = lead;
  useEffect(() => {
    document.documentElement.classList.add('lead-sent');
    return () => document.documentElement.classList.remove('lead-sent');
  }, []);
  const first = lead.name.trim().split(/\s+/)[0];
  const hi = first ? `, ${first}` : '';
  // Phone is optional on some forms, so only promise a call we can make.
  const reply = hasPhone ? `call you ${callPromise(lead.at)}` : 'email you';

  const intro = intent === 'visit' ? (
    <>
      <VisitHeading>Pick your time{hi}.</VisitHeading>
      <p className={`${visitBody} mb-6`}>Next openings at our {showroom} showroom:</p>
    </>
  ) : (
    <>
      <VisitHeading>We got it{hi}.</VisitHeading>
      <p className={`${visitBody} mb-4`}>Our {showroom} team will {reply} with answers.</p>
      <p className={`${visitBody} mb-6`}>Want to see full slabs and get pricing for your layout? These times are open:</p>
    </>
  );
  const footer = intent === 'visit'
    ? <>Can’t pick right now? We’ll {reply}.<br /><CallLine showroom={showroom} /></>
    : <CallLine showroom={showroom} />;

  return (
    <div className="py-8 animate-fade-in">
      {token ? (
        <VisitPicker token={token} intro={() => intro} footer={() => footer} />
      ) : (
        // The lead is saved, but there's no link to book with. Send them to the calendar.
        <div className="text-center max-w-md mx-auto">
          <VisitHeading>{intent === 'visit' ? `Pick your time${hi}.` : `We got it${hi}.`}</VisitHeading>
          <p className={`${visitBody} mb-6`}>Our {showroom} team will {reply}. You can also pick a showroom time now:</p>
          <Link to="/book" className="block w-full rounded-[6px] bg-stone-gold text-obsidian text-[15px] font-medium px-6 py-3.5 no-underline hover:bg-stone-gold-light transition-colors">Pick a time</Link>
          <p className="mt-7 text-[14px] text-cool-gray font-light"><CallLine showroom={showroom} /></p>
        </div>
      )}
    </div>
  );
}
