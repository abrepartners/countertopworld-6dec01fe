const SHOWROOMS = [
  { value: 'Rogers', label: 'Rogers / NWA' },
  { value: 'Bryant', label: 'Bryant / Little Rock' },
];

/**
 * Required, with nothing preselected: a skipped question would send the lead to
 * the wrong team. Real radio buttons, so the browser points out a missed answer
 * and the value goes out with the form as `preferredLocation`.
 */
export default function ShowroomChoice() {
  return (
    <fieldset className="border-none p-0">
      <legend className="text-[12px] text-cool-gray font-light tracking-wide mb-3">Preferred showroom:</legend>
      <div className="flex flex-wrap gap-3">
        {SHOWROOMS.map(({ value, label }) => (
          <label key={value} className="relative cursor-pointer">
            <input type="radio" name="preferredLocation" value={value} required className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            <span className="block px-5 py-2.5 rounded-[6px] text-[13px] tracking-wide border border-stone-gold/20 text-cool-gray transition-colors duration-500 peer-hover:border-stone-gold/40 peer-checked:border-stone-gold peer-checked:bg-stone-gold peer-checked:text-obsidian peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-stone-gold">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
