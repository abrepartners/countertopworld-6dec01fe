import { Link } from 'react-router-dom';

/**
 * The line beside the button of every website form: what Google and Meta get
 * when the form is sent. /teams and /refer are static pages and carry their own
 * copy, which names only Meta (Google's ad tag is not on those pages).
 */
export default function FormAdNotice({ className = '' }: { className?: string }) {
  const linkClass =
    'text-stone-gold hover:text-stone-gold-light underline underline-offset-2 transition-colors';
  return (
    <p className={`text-[13px] text-cool-gray font-light leading-relaxed ${className}`}>
      When you send this form, we share coded contact details with Google and Meta to measure our
      ads. See our{' '}
      <Link to="/privacy-policy" className={linkClass} target="_blank" rel="noopener noreferrer">
        Privacy Policy
      </Link>{' '}
      and{' '}
      <Link to="/privacy-policy#your-ad-choices" className={linkClass} target="_blank" rel="noopener noreferrer">
        Your Ad Choices
      </Link>
      .
    </p>
  );
}
