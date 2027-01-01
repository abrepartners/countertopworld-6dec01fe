// The questions every lead form asks, so the rep knows the project before they
// call or meet. One tap each. Project and timing match the Facebook lead form.
export const CLIENT_TYPES = ['Homeowner', 'Builder / Contractor', 'Designer / Architect'] as const;
export type ClientType = (typeof CLIENT_TYPES)[number];

const PROJECTS: Record<ClientType, string[]> = {
  Homeowner: ['Kitchen', 'Bathroom', 'Kitchen and bath', 'Outdoor or fireplace', 'Something else'],
  'Builder / Contractor': ['New home', 'Remodel', 'Multi-unit or subdivision', 'Commercial', 'Something else'],
  'Designer / Architect': ['Kitchen', 'Bathroom', 'Whole home', 'Commercial or hospitality', 'Something else'],
};
const TIMING = ['Within 30 days', '1 to 3 months', '3+ months', 'Just researching'];
const MEASURED = ['Yes, I have measurements', 'I have plans or drawings', 'Not yet'];

/** Real radio buttons, so the browser points out a missed question. */
export function Choice({ legend, name, options, labels, value, onChange }: {
  legend: string;
  name: string;
  options: readonly string[];
  labels?: Record<string, string>;
  value?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <fieldset className="border-none p-0">
      <legend className="text-[12px] text-cool-gray font-light tracking-wide mb-3">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => (
          <label key={o} className="relative cursor-pointer">
            <input
              type="radio" name={name} value={o} required
              {...(onChange ? { checked: o === value, onChange: () => onChange(o) } : {})}
              className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            <span className="block px-5 py-2.5 rounded-[6px] text-[13px] tracking-wide border border-stone-gold/20 text-cool-gray transition-colors duration-500 peer-hover:border-stone-gold/40 peer-checked:border-stone-gold peer-checked:bg-stone-gold peer-checked:text-obsidian peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-stone-gold">
              {labels?.[o] ?? o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Nothing is preselected: a skipped question would send the lead to the wrong team. */
export function ShowroomChoice() {
  return (
    <Choice
      legend="Which showroom?" name="preferredLocation" options={['Bryant', 'Rogers']}
      labels={{ Bryant: 'Bryant / Little Rock', Rogers: 'Rogers / NWA' }}
    />
  );
}

export default function ProjectQuestions({ clientType }: { clientType: ClientType }) {
  return (
    <>
      <Choice
        key={clientType}
        legend={clientType === 'Homeowner' ? 'What are you updating?' : 'What kind of project is it?'}
        name="project_type"
        options={PROJECTS[clientType]}
      />
      <Choice legend="When do you want it installed?" name="timeline" options={TIMING} />
      <Choice legend="Do you have measurements?" name="measurements" options={MEASURED} />
    </>
  );
}
