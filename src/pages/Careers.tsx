import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CareersApplyForm from '../components/CareersApplyForm';
import CareersLayout, { HiringSteps } from '../components/CareersLayout';
import { apprenticeship, apprenticeshipCopy, careerPageHead, careersCopy, heroImage, listedRoles } from '../data/careers';
import { applyPageHead } from '../lib/pageHead';

export default function CareersPage() {
  const [role, setRole] = useState('');
  useEffect(() => applyPageHead(careerPageHead()), []);

  function apply(slug: string) {
    setRole(slug);
    document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.querySelector<HTMLSelectElement>('#apply select[name="role"]')?.focus({ preventScroll: true });
  }

  return <CareersLayout>
    <section className="pt-32 px-6 text-center max-w-6xl mx-auto">
      <p className="font-mono text-[11px] tracking-[4px] text-stone-gold uppercase mb-8">Careers</p>
      <h1 className="font-display text-[clamp(2.5rem,7vw,5.5rem)] font-light tracking-tighter leading-[1.05] text-vein-white mb-8">{careersCopy.h1}</h1>
      <p className="text-[17px] md:text-[19px] text-cool-gray font-light leading-relaxed max-w-2xl mx-auto mb-10">{careersCopy.subhead}</p>
      <a href="#open-roles" className="inline-flex rounded-[6px] bg-stone-gold text-obsidian px-8 py-3.5 text-[14px] font-medium">See open roles</a>
      <div className="mt-16 aspect-[21/9] bg-granite rounded-[12px] overflow-hidden border border-stone-gold/10">
        {heroImage && <img src={heroImage} alt="Countertop World stone fabrication shop" className="w-full h-full object-cover" />}
      </div>
    </section>
    <section className="px-6 py-24 max-w-6xl mx-auto" aria-labelledby="why-heading">
      <h2 id="why-heading" className="font-display text-4xl text-vein-white mb-10">Why Countertop World</h2>
      <div className="grid md:grid-cols-3 gap-6">{careersCopy.benefits.map(item => <article key={item.title} className="bg-granite rounded-[12px] p-8 border border-stone-gold/10">
        <h3 className="text-vein-white text-[17px] font-medium mb-4">{item.title}</h3><p className="text-cool-gray text-[14px] leading-relaxed">{item.body}</p>
      </article>)}</div>
    </section>
    <section id="open-roles" aria-labelledby="roles-heading" className="scroll-mt-24 px-6 py-24 bg-granite/50 border-y border-stone-gold/10">
      <div className="max-w-6xl mx-auto">
        <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">Join the team</p>
        <h2 id="roles-heading" className="font-display text-4xl text-vein-white mb-10">Open roles</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {listedRoles.map(item => <article key={item.slug} className="bg-granite rounded-[12px] p-8 border border-stone-gold/10 flex flex-col items-start">
            <p className="font-mono text-[11px] text-stone-gold tracking-widest uppercase mb-4">{item.shop} / Full time</p>
            <h3 className="font-display text-3xl text-vein-white mb-4"><Link to={`/careers/${item.slug}`} className="hover:text-stone-gold">{item.title}</Link></h3>
            <p className="text-cool-gray text-[15px] leading-relaxed mb-8">{item.summary}</p>
            <button onClick={() => apply(item.slug)} className="mt-auto rounded-[6px] border border-stone-gold/30 px-6 py-3 text-vein-white hover:bg-stone-gold hover:text-obsidian">Apply</button>
          </article>)}
          <article className="bg-granite rounded-[12px] p-8 border border-stone-gold/10 md:col-span-2">
            <p className="font-mono text-[11px] text-stone-gold tracking-widest uppercase mb-4">Any / Always open</p>
            <h3 className="font-display text-3xl text-vein-white mb-4">Not seeing your role?</h3>
            <p className="text-cool-gray leading-relaxed mb-8">{careersCopy.generalSummary}</p>
            <button onClick={() => apply('general')} className="rounded-[6px] border border-stone-gold/30 px-6 py-3 text-vein-white hover:bg-stone-gold hover:text-obsidian">Apply</button>
          </article>
        </div>
      </div>
    </section>
    {apprenticeship && <section id="apprenticeship" aria-labelledby="apprenticeship-heading" className="px-6 py-24 max-w-6xl mx-auto">
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4">{apprenticeshipCopy.eyebrow}</p>
        <h2 id="apprenticeship-heading" className="font-display text-4xl text-vein-white mb-8">{apprenticeshipCopy.headline}</h2>
        <div className="space-y-6 text-cool-gray leading-relaxed">
          {apprenticeshipCopy.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <p><span className="text-vein-white font-medium">Who it's for: </span>{apprenticeshipCopy.audience}</p>
        </div>
        <button onClick={() => apply('apprentice-fabricator')} className="mt-8 rounded-[6px] bg-stone-gold text-obsidian px-8 py-3.5 text-[14px] font-medium hover:bg-stone-gold-light">{apprenticeshipCopy.button}</button>
      </div>
    </section>}
    <HiringSteps />
    <CareersApplyForm role={role} onRoleChange={setRole} />
  </CareersLayout>;
}
