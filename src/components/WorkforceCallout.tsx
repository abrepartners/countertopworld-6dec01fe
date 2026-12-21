import claims from '@/data/claims.json';
import { WORKFORCE_LINKS } from '@/data/workforce';

// Owner-approved workforce statement (claims.json workforceStatement),
// verbatim, once per page: /builders, /areas/bryant, /areas/rogers.
export default function WorkforceCallout({ className = '' }: { className?: string }) {
  return (
    <aside aria-label="Industry guidance" className={`border-l-2 border-stone-gold/40 pl-6 py-1 ${className}`}>
      <p className="text-[15px] text-vein-white font-light leading-relaxed">{claims.workforceStatement}</p>
      <p className="text-[14px] text-cool-gray font-light mt-3">
        Industry resources:{' '}
        {WORKFORCE_LINKS.map((l, i) => (
          <span key={l.url}>
            {i > 0 && ' · '}
            <a href={l.url} rel="noopener" className="text-stone-gold hover:text-stone-gold-light underline underline-offset-4 decoration-stone-gold/40 transition-colors">{l.label}</a>
          </span>
        ))}
      </p>
    </aside>
  );
}
