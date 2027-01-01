/** A field people never see. Only bots fill it in, and they get no emails. */
export default function BotTrap() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>Leave this empty<input type="text" name="reference_note" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}
