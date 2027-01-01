export type Intent = 'visit' | 'info';

const OPTIONS: Array<{ key: Intent; label: string }> = [
  { key: 'visit', label: 'Book a showroom visit' },
  { key: 'info', label: 'Get information first' },
];

/** The one question that picks the path. Both paths end with open showroom times. */
export default function IntentChoice({ value, onChange }: { value: Intent; onChange: (v: Intent) => void }) {
  return (
    <fieldset className="flex flex-col gap-3 border-none p-0">
      <legend className="text-[12px] text-cool-gray font-light tracking-wide mb-3">What would you like to do?</legend>
      <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="What would you like to do?">
        {OPTIONS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={value === key}
            onClick={() => onChange(key)}
            className={`px-5 py-2.5 rounded-[6px] text-[13px] tracking-wide transition-all duration-500 border ${
              value === key
                ? 'border-stone-gold bg-stone-gold text-obsidian'
                : 'border-stone-gold/20 text-cool-gray hover:border-stone-gold/40 hover:text-vein-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
