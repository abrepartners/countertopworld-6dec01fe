import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import BotTrap from './BotTrap';
import LeadNextStep, { type SentLead } from './LeadNextStep';
import ProjectQuestions, { Choice, CLIENT_TYPES, type ClientType } from './ProjectQuestions';
import SmsConsent from './SmsConsent';
import { submitLead } from '../lib/lead';
import { trackLead } from '../lib/tracking';
import { SHOWROOMS, type ShowroomKey } from '../lib/visit';

const field =
  'w-full bg-transparent border-b border-stone-gold/15 py-4 text-[16px] text-vein-white font-light placeholder:text-cool-gray/60 outline-none focus:border-stone-gold transition-colors duration-500';

export default function BookingForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [sent, setSent] = useState<SentLead>();
  const [clientType, setClientType] = useState<ClientType>('Homeowner');
  const [initialShowroom] = useState(() => {
    if (typeof window === 'undefined') return undefined;
    const showroom = new URLSearchParams(window.location.search).get('showroom')?.toLowerCase();
    return showroom === 'rogers' ? 'Rogers' : showroom === 'bryant' ? 'Bryant' : undefined;
  });
  if (sent) return <LeadNextStep lead={sent} />;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const data = new FormData(e.currentTarget);
    data.append('intent', 'visit');
    const { ok, eventId, pickToken, dryRun } = await submitLead(data, 'book');
    if (!ok) return setStatus('error');
    if (!dryRun) trackLead({ eventId });
    setSent({
      name: String(data.get('name') ?? ''), hasPhone: true, intent: 'visit',
      showroom: data.get('preferredLocation') as ShowroomKey, token: pickToken, at: new Date(),
    });
  };

  return (
    <form className="flex flex-col gap-9 max-w-[720px]" onSubmit={onSubmit}>
      <fieldset className="border-none p-0">
        <legend className="text-[12px] text-cool-gray font-light tracking-wide mb-3">Which showroom?</legend>
        <div className="grid sm:grid-cols-2 gap-3">
          {(Object.keys(SHOWROOMS) as ShowroomKey[]).map((r) => (
            <label key={r} className="relative cursor-pointer">
              <input type="radio" name="preferredLocation" value={r} defaultChecked={r === initialShowroom} required className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
              <span className="block rounded-[6px] px-5 py-4 border border-stone-gold/20 transition-colors duration-300 peer-hover:border-stone-gold/40 peer-checked:border-stone-gold peer-checked:bg-stone-gold/10 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-stone-gold">
                <span className="block text-[17px] text-vein-white mb-1">{r}</span>
                <span className="block text-[14px] text-cool-gray font-light leading-relaxed">{SHOWROOMS[r].street}<br />{SHOWROOMS[r].city}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Choice legend="I am a:" name="clientType" options={CLIENT_TYPES} value={clientType} onChange={(v) => setClientType(v as ClientType)} />
      <ProjectQuestions clientType={clientType} />

      <div className="flex flex-col gap-4">
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
          <div><label htmlFor="bk-name" className="sr-only">Name</label><input id="bk-name" name="name" type="text" autoComplete="name" placeholder="Name" required className={field} /></div>
          <div><label htmlFor="bk-phone" className="sr-only">Phone</label><input id="bk-phone" name="phone" type="tel" autoComplete="tel" placeholder="Phone" required className={field} /></div>
        </div>
        <div><label htmlFor="bk-email" className="sr-only">Email</label><input id="bk-email" name="email" type="email" autoComplete="email" placeholder="Email" required className={field} /></div>
        <div><label htmlFor="bk-details" className="sr-only">Anything else we should know?</label><textarea id="bk-details" name="details" rows={2} placeholder="Stone, colors or anything else we should know (optional)" className={`${field} resize-none`} /></div>
      </div>

      <BotTrap />
      <SmsConsent />

      <div>
        <button type="submit" disabled={status === 'sending'} className="inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-[6px] bg-stone-gold text-obsidian text-[15px] font-medium px-8 py-4 hover:bg-stone-gold-light transition-colors duration-300 disabled:opacity-60">
          {status === 'sending' ? 'Checking…' : 'See open times'} <ArrowRight size={16} aria-hidden="true" />
        </button>
        {status === 'error' && (
          <p role="alert" className="mt-4 text-[14px] text-cool-gray">
            That didn’t go through. Please try again, or call Bryant{' '}
            <a href="tel:+15014818117" className="underline">(501) 481-8117</a> or Rogers{' '}
            <a href="tel:+14799009119" className="underline">(479) 900-9119</a>.
          </p>
        )}
      </div>
    </form>
  );
}
