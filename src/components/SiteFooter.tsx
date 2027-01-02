import { Link } from 'react-router-dom';

// bookTo: where "Book a Visit" goes. Northwest Arkansas city pages pass the
// Rogers booking link (see lib/bookPath.ts).
export default function SiteFooter({ bookTo = '/book' }: { bookTo?: string }) {
  return (
    <footer className="py-20 px-6 lg:px-10 bg-granite border-t border-stone-gold/10" role="contentinfo">
      <div className="max-w-[1440px] mx-auto">
        <div className="flex flex-col lg:flex-row justify-between gap-16 mb-16">
          <div className="max-w-sm">
            <Link to="/" className="font-display text-[20px] font-medium tracking-tight text-stone-gold block mb-4 no-underline">Countertop World</Link>
            <p className="text-[13px] text-cool-gray font-light leading-relaxed mb-4">Family-owned stone fabrication since 2017. Two Arkansas locations. Everything cut, finished, and installed by our crew.</p>
            <p className="font-mono text-[11px] text-cool-gray tracking-[3px] uppercase mb-4">Strength. Set in Stone.</p>
            <div className="flex items-center gap-4">
              <a href="https://www.instagram.com/countertopworld/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-cool-gray hover:text-stone-gold transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/></svg></a>
              <a href="https://www.facebook.com/countertopworld/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-cool-gray hover:text-stone-gold transition-colors"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-12 sm:gap-16 text-[13px] font-light text-cool-gray">
            <address className="not-italic"><h4 className="font-mono text-stone-gold/80 font-medium mb-4 text-[10px] tracking-[3px] uppercase">Northwest Arkansas</h4><p className="mb-1">1706 W Commerce Dr</p><p className="mb-3">Rogers, AR 72756</p><a href="tel:+14799009119" className="text-vein-white font-medium hover:text-stone-gold transition-colors">(479) 900-9119</a></address>
            <address className="not-italic"><h4 className="font-mono text-stone-gold/80 font-medium mb-4 text-[10px] tracking-[3px] uppercase">Central Arkansas</h4><p className="mb-1">26096 Interstate 30</p><p className="mb-3">Bryant, AR 72022</p><a href="tel:+15014818117" className="text-vein-white font-medium hover:text-stone-gold transition-colors">(501) 481-8117</a></address>
            <div><h4 className="font-mono text-stone-gold/80 font-medium mb-4 text-[10px] tracking-[3px] uppercase">Hours</h4><p className="mb-1">Monday – Friday</p><p className="mb-1">8:00 am – 5:00 pm</p><p className="mt-3">Saturday by appointment only</p></div>
          </div>
        </div>
        <p className="text-[15px] text-vein-white font-light leading-relaxed mb-10 max-w-3xl">
          We and third parties, including Google and Meta, use cookies and pixels to collect information here and on
          other sites. It is used to measure our site and show ads based on your visits.{' '}
          <Link to="/privacy-policy#cookies-analytics-ads" className="text-stone-gold hover:text-stone-gold-light underline underline-offset-2 transition-colors">See how this works</Link>.{' '}
          <Link to="/privacy-policy#your-ad-choices" className="text-stone-gold hover:text-stone-gold-light underline underline-offset-2 transition-colors">Your ad choices</Link>.
        </p>
        <nav aria-label="Footer navigation" className="pb-10 mb-10 border-b border-stone-gold/10">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-[12px] text-cool-gray font-light list-none p-0 m-0">
            <li><Link to="/" className="hover:text-vein-white transition-colors no-underline">Home</Link></li>
            <li><Link to="/stones/engineered-quartz" className="hover:text-vein-white transition-colors no-underline">Quartz</Link></li>
            <li><Link to="/stones/natural-granite" className="hover:text-vein-white transition-colors no-underline">Granite</Link></li>
            <li><Link to="/stones/marble" className="hover:text-vein-white transition-colors no-underline">Marble</Link></li>
            <li><Link to="/stones/quartzite" className="hover:text-vein-white transition-colors no-underline">Quartzite</Link></li>
            <li><Link to="/stones/porcelain" className="hover:text-vein-white transition-colors no-underline">Porcelain</Link></li>
            <li><Link to="/stones/soapstone-onyx" className="hover:text-vein-white transition-colors no-underline">Soapstone &amp; Onyx</Link></li>
            <li><Link to="/solid-surface-countertops" className="hover:text-vein-white transition-colors no-underline">Solid Surface</Link></li>
            <li><Link to="/builders" className="hover:text-vein-white transition-colors no-underline">Builders</Link></li>
            <li><Link to="/commercial-countertops" className="hover:text-vein-white transition-colors no-underline">Commercial</Link></li>
            <li><Link to="/designers" className="hover:text-vein-white transition-colors no-underline">Designers</Link></li>
            <li><Link to={bookTo} className="hover:text-vein-white transition-colors no-underline">Book a Visit</Link></li>
            <li><Link to="/knowledge" className="hover:text-vein-white transition-colors no-underline">Knowledge Center</Link></li>
            <li><Link to="/blog" className="hover:text-vein-white transition-colors no-underline">Blog</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-vein-white transition-colors no-underline">Privacy Policy</Link></li>
            <li><Link to="/sms-terms" className="hover:text-vein-white transition-colors no-underline">SMS Terms</Link></li>
          </ul>
          <p className="font-mono text-[9px] text-cool-gray/50 tracking-[2px] uppercase mt-6 mb-3">
            <Link to="/areas" className="hover:text-cool-gray transition-colors no-underline">Service Areas</Link>
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-cool-gray font-light list-none p-0 m-0">
            <li><Link to="/areas/little-rock" className="hover:text-vein-white transition-colors no-underline">Little Rock</Link></li>
            <li><Link to="/areas/bryant" className="hover:text-vein-white transition-colors no-underline">Bryant</Link></li>
            <li><Link to="/areas/benton" className="hover:text-vein-white transition-colors no-underline">Benton</Link></li>
            <li><Link to="/areas/rogers" className="hover:text-vein-white transition-colors no-underline">Rogers</Link></li>
            <li><Link to="/areas/bentonville" className="hover:text-vein-white transition-colors no-underline">Bentonville</Link></li>
            <li><Link to="/areas/fayetteville" className="hover:text-vein-white transition-colors no-underline">Fayetteville</Link></li>
            <li><Link to="/areas/springdale" className="hover:text-vein-white transition-colors no-underline">Springdale</Link></li>
            <li><Link to="/areas/conway" className="hover:text-vein-white transition-colors no-underline">Conway</Link></li>
            <li><Link to="/areas/hot-springs" className="hover:text-vein-white transition-colors no-underline">Hot Springs</Link></li>
            <li><Link to="/areas" className="text-stone-gold/70 hover:text-stone-gold transition-colors no-underline">All Service Areas</Link></li>
          </ul>
        </nav>
        <p className="text-[11px] text-cool-gray/60 font-light leading-relaxed mb-6 max-w-3xl">
          By providing your number you agree to receive SMS from Countertop World LLC. Msg &amp; data rates may apply. Msg frequency varies. Reply STOP to cancel, HELP for help.{' '}
          <Link to="/privacy-policy" className="text-stone-gold/80 hover:text-stone-gold transition-colors no-underline">Privacy Policy</Link>
          {' · '}
          <Link to="/sms-terms" className="text-stone-gold/80 hover:text-stone-gold transition-colors no-underline">SMS Terms</Link>
        </p>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-cool-gray font-light">
          <p>&copy; {new Date().getFullYear()} Countertop World, LLC. All rights reserved.</p>
          <div className="flex items-center gap-6"><span>BBB A+ Accredited</span><span className="text-stone-gold/30">·</span><span>4.4 ★ · 109+ Reviews</span><span className="text-stone-gold/30">·</span><span>Family-owned since 2017</span></div>
        </div>
      </div>
    </footer>
  );
}
