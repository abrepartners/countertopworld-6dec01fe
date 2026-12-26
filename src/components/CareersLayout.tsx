import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { hiringSteps } from '../data/careers';
import SiteFooter from './SiteFooter';

export function HiringSteps() {
  return <section aria-labelledby="hiring-heading" className="px-6 py-24 max-w-6xl mx-auto">
    <h2 id="hiring-heading" className="font-display text-4xl text-vein-white mb-10">How hiring works</h2>
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 list-decimal list-inside text-stone-gold">
      {hiringSteps.map(step => <li key={step}><span className="text-cool-gray leading-relaxed">{step}</span></li>)}
    </ol>
  </section>;
}

export default function CareersLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-obsidian antialiased">
    <nav aria-label="Site navigation" className="fixed top-0 inset-x-0 z-50 bg-obsidian/80 backdrop-blur-xl border-b border-stone-gold/10 px-6 h-14 flex items-center justify-between gap-4">
      <Link to="/" className="font-display text-[16px] font-medium text-stone-gold">Countertop World</Link>
      <Link to="/careers" className="text-[13px] text-cool-gray hover:text-vein-white">Careers</Link>
    </nav>
    <main id="main-content">
      {children}
      <section className="px-6 py-16 text-center text-cool-gray leading-relaxed">
        <p>Questions about working here? Call the Bryant shop at <a href="tel:+15014818117" className="text-stone-gold underline">(501) 481-8117</a> or the Rogers shop at <a href="tel:+14799009119" className="text-stone-gold underline">(479) 900-9119</a>.</p>
      </section>
    </main>
    <SiteFooter careers />
  </div>;
}
