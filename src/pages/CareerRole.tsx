import { useEffect, useState } from 'react';
import CareersApplyForm from '../components/CareersApplyForm';
import CareersLayout, { HiringSteps } from '../components/CareersLayout';
import { careerPageHead, jobPosting, type CareerRole } from '../data/careers';
import { applyPageHead } from '../lib/pageHead';

export default function CareerRolePage({ role }: { role: CareerRole }) {
  const [selectedRole, setSelectedRole] = useState(role.slug);
  useEffect(() => {
    const cleanup = applyPageHead(careerPageHead(role));
    document.getElementById('career-job-schema-ssr')?.remove();
    const script = document.createElement('script');
    script.id = 'career-job-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jobPosting(role));
    document.head.appendChild(script);
    return () => { cleanup(); script.remove(); };
  }, [role]);

  return <CareersLayout>
    <section className="pt-32 pb-16 px-6 max-w-4xl mx-auto">
      <p className="font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-6">Careers</p>
      <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] font-light text-vein-white leading-tight mb-6">{role.title}</h1>
      <p className="font-mono text-[12px] text-stone-gold uppercase tracking-widest mb-8">{role.shop} / Full time</p>
      <p className="text-[18px] text-cool-gray leading-relaxed">{role.summary}</p>
    </section>
    <HiringSteps />
    <CareersApplyForm role={selectedRole} onRoleChange={setSelectedRole} />
  </CareersLayout>;
}
