import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { heardOptions, listedRoles, thankYou } from '../data/careers';
import { submitLead } from '../lib/lead';
import { trackJobApplication } from '../lib/tracking';
import SmsConsent from './SmsConsent';

const fieldClass = 'mt-2 w-full min-w-0 bg-obsidian border border-stone-gold/20 rounded-[6px] px-4 py-3 text-[15px] text-vein-white focus:outline-none focus:border-stone-gold focus:ring-1 focus:ring-stone-gold';

export default function CareersApplyForm({ role, onRoleChange }: { role: string; onRoleChange: (role: string) => void }) {
  const [heard, setHeard] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const salesRole = listedRoles.find(item => item.slug === role)?.salesRole;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'submitting') return;
    setStatus('submitting');
    const data = new FormData(event.currentTarget);
    const result = await submitLead(data, 'careers');
    if (result.ok) {
      setStatus('success');
      trackJobApplication(role);
    } else setStatus('error');
  }

  return (
    <section id="apply" aria-labelledby="apply-heading" className="scroll-mt-24 px-6 py-24 bg-granite/50 border-y border-stone-gold/10">
      <div className="max-w-2xl mx-auto">
        <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Apply</p>
        <h2 id="apply-heading" className="font-display text-4xl text-vein-white mb-10">Apply here.</h2>
        {status === 'success' ? (
          <div role="status" className="text-vein-white leading-relaxed">
            <p>{thankYou}</p>
            <Link to="/#work" className="inline-block mt-4 text-stone-gold underline">View the gallery</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6 text-[14px] text-cool-gray">
            <fieldset disabled={status === 'submitting'} className="space-y-6 min-w-0">
              <legend className="sr-only">Job application</legend>
              <div className="grid sm:grid-cols-2 gap-6">
                <label>First name *<input name="first_name" autoComplete="given-name" required className={fieldClass} /></label>
                <label>Last name *<input name="last_name" autoComplete="family-name" required className={fieldClass} /></label>
                <label>Phone (for calls and texts) *<input name="phone" type="tel" autoComplete="tel" required className={fieldClass} /></label>
                <label>Email *<input name="email" type="email" autoComplete="email" required className={fieldClass} /></label>
              </div>
              <label className="block">Role *
                <select name="role" value={role} onChange={event => onRoleChange(event.target.value)} required className={fieldClass}>
                  <option value="">Select a role</option>
                  {listedRoles.map(item => <option key={item.slug} value={item.slug}>{item.title} ({item.shop})</option>)}
                  <option value="general">General application</option>
                </select>
              </label>
              <label className="block">Shop *
                <select name="shop" defaultValue="" required className={fieldClass}>
                  <option value="">Select a shop</option>
                  <option value="bryant">Bryant</option><option value="rogers">Rogers</option><option value="either">Either</option>
                </select>
              </label>
              <label className="block">How did you hear about us? *
                <select name="heard" value={heard} onChange={event => setHeard(event.target.value)} required className={fieldClass}>
                  <option value="">Select an answer</option>
                  {heardOptions.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              {heard === 'employee' && <label className="block">Employee's name<input name="employee_name" className={fieldClass} /></label>}
              <fieldset><legend className="mb-3">Are you 18 or older? *</legend>
                <div className="flex gap-8">{['Yes', 'No'].map(answer => <label key={answer} className="flex items-center gap-2"><input type="radio" name="adult" value={answer} required className="accent-stone-gold" />{answer}</label>)}</div>
              </fieldset>
              <label className="block">Tell us about something you built, fixed or learned to do
                <textarea name="built_answer" maxLength={500} rows={4} className={fieldClass} />
              </label>
              {salesRole && <label className="block">A new app or system you learned at work<textarea name="sales_answer" rows={4} className={fieldClass} /></label>}
              <SmsConsent />
              <button type="submit" className="rounded-[6px] bg-stone-gold text-obsidian px-8 py-3.5 font-medium hover:bg-stone-gold-light focus-visible:ring-2 focus-visible:ring-stone-gold disabled:opacity-60">{status === 'submitting' ? 'Sending...' : 'Submit application'}</button>
            </fieldset>
            {status === 'error' && <p role="alert">That didn&rsquo;t go through. Please try again, or call Bryant <a href="tel:+15014818117" className="underline">(501) 481-8117</a> or Rogers <a href="tel:+14799009119" className="underline">(479) 900-9119</a>.</p>}
          </form>
        )}
      </div>
    </section>
  );
}
