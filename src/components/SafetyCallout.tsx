import { Link } from 'react-router-dom';
import claims from '@/data/claims.json';

// Owner-approved safety statement (claims.json safetyStatement), rendered
// verbatim, once per page, on: the silica guide, commercial, builders, and
// the Rogers and Bryant location pages. Do not add results or other claims.
export const SILICA_GUIDE_HREF = '/knowledge/silica-silicosis-countertop-fabrication';

export default function SafetyCallout({ showGuideLink = true, className = '' }: { showGuideLink?: boolean; className?: string }) {
  return (
    <aside aria-label="Shop safety" className={`rounded-[8px] border border-stone-gold/25 bg-stone-gold/5 px-6 py-5 ${className}`}>
      <p className="text-[15px] text-vein-white font-light leading-relaxed">{claims.safetyStatement}</p>
      {showGuideLink && (
        <p className="text-[14px] text-cool-gray font-light mt-3">
          <Link to={SILICA_GUIDE_HREF} className="text-stone-gold hover:text-stone-gold-light underline underline-offset-4 decoration-stone-gold/40 transition-colors">Read our guide to silica, silicosis and countertop fabrication</Link>
        </p>
      )}
    </aside>
  );
}
