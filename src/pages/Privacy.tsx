import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { applyPageHead } from "../lib/pageHead";
import LegalPageLayout from "../components/LegalPageLayout";

// Set this to the day this text goes live.
const LAST_UPDATED = "January 2, 2027";

export default function Privacy() {
  const { hash, key } = useLocation();

  useEffect(() => {
    return applyPageHead({
      title: "Privacy Policy | Countertop World",
      description:
        "How Countertop World LLC uses and shares information for appointments, text messages, analytics and ads, and how to manage your ad choices.",
      path: "/privacy-policy",
      breadcrumbs: [
        { name: "Home", path: "/" },
        { name: "Privacy Policy", path: "/privacy-policy" },
      ],
    });
  }, []);

  // The site-wide notices link to "Cookies, Analytics & Ads" and "Your Ad
  // Choices" on this page. The sections only exist once React has drawn them,
  // so the jump is made here. Keep it after applyPageHead, which scrolls to the
  // top of the page.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <LegalPageLayout
      title="Privacy Policy"
      subtitle={
        <p className="text-[13px] text-cool-gray font-light">
          Last updated: {LAST_UPDATED}
        </p>
      }
    >
      <main className="max-w-[760px] mx-auto px-6 py-16 text-[15px] text-cool-gray font-light leading-relaxed [&_h2]:font-display [&_h2]:text-vein-white [&_h2]:font-light [&_h2]:tracking-tight [&_h2]:text-[clamp(1.3rem,3vw,1.7rem)] [&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:scroll-mt-20 [&_h3]:text-vein-white [&_h3]:font-medium [&_h3]:text-[16px] [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:scroll-mt-20 [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:space-y-2 [&_ul]:pl-5 [&_li]:list-disc [&_strong]:text-vein-white [&_strong]:font-medium [&_a]:text-stone-gold [&_a:hover]:text-stone-gold-light [&_a]:transition-colors">
        <p>
          This Privacy Policy explains how Countertop World LLC (“Countertop
          World,” “we,” “us,” or “our”) collects, uses, and shares information
          when you visit our website, contact us, or use our services. By
          using our website or providing us your information, you agree to the
          practices described here.
        </p>

        <h2>Information We Collect</h2>
        <p>
          We collect information you give us directly, information from people
          who refer you, and information collected automatically:
        </p>
        <ul>
          <li>
            <strong>Information you provide:</strong> your name, mobile phone
            number, email address, street address, company name, visit times,
            your choice about text messages, and the project details you
            submit through a form, by phone, or in person. This includes forms
            you send us on Facebook or Instagram.
          </li>
          <li>
            <strong>Information from someone who refers you:</strong> if
            someone refers you to us, they may give us your name, phone
            number, email address, street address, and project type.
          </li>
          <li>
            <strong>Information collected automatically:</strong> your
            internet (IP) address, browser and device type, the pages you
            view, and what you do on our site. We also collect marketing
            information, such as the site you came from, campaign labels in
            links, and ad click identifiers from companies such as Google and
            Meta. This helps us understand how visitors find us.
          </li>
        </ul>

        <h2>How We Use Your Information</h2>
        <ul>
          <li>
            Respond to your inquiries and provide estimates and quotes.
          </li>
          <li>
            Schedule and confirm showroom visits, appointments, and
            installations.
          </li>
          <li>
            Send order, project, and service updates.
          </li>
          <li>
            Provide customer support and follow-up.
          </li>
          <li>
            Operate, measure, and improve our website and marketing.
          </li>
          <li>
            Measure our ads, and build groups of people who visited our
            website or contacted us, so that we can show them our ads.
          </li>
        </ul>

        <h2>Text Messaging (SMS) Privacy</h2>
        <p>
          If you agree to receive text messages from Countertop World LLC (for
          example, by checking the texting box on a form, in person, or by
          replying to a message), we may send you SMS text messages related to
          your project, appointment, quote, or account.
        </p>
        <p>
          <strong>What we collect:</strong> Your name, mobile phone number,
          and the information you submit through our forms (such as project
          details, address, and email).
        </p>
        <p>
          <strong>How we use it:</strong> To send appointment reminders, quote
          and order updates, customer-service replies, and occasional
          marketing messages about our products and services.
        </p>
        <p>
          <strong>Who we share it with:</strong> Service providers handle this
          information so that we can send and receive messages, such as our
          scheduling and messaging platform and the agency that manages our
          CRM. The section “Cookies, Analytics &amp; Ads” explains what we
          share with Google and Meta when you send a form or book a visit.
        </p>
        <p>
          SMS consent is not shared with third parties or affiliates for
          marketing purposes. Your mobile opt-in and consent to receive text
          messages will never be shared with or sold to any third party or
          affiliate for their marketing purposes.
        </p>
        <p>
          You can opt out of text messages at any time by replying STOP. For
          help, reply HELP or contact us at <a
          href="mailto:contact@countertopworldar.com">contact@countertopworldar.com</a>{" "}
          or <a href="tel:+15014818117">501-481-8117</a>.
        </p>

        <h2 id="cookies-analytics-ads">Cookies, Analytics &amp; Ads</h2>
        <p>
          We use cookies, pixels, and similar technologies to operate the
          site, remember your preferences, and measure performance. You can
          control cookies through your browser settings.
        </p>
        <p>
          <strong>Analytics.</strong> We use Google Analytics, including
          Google signals and its audience features. We and Google use
          identifiers from our own site, such as Analytics cookies, together
          with Google’s advertising cookies and other identifiers. This helps
          us understand how people find and use our site, measure our ads, and
          build groups of past visitors. If you are signed in to Google and
          allow personalized ads, Google may connect your visit with
          information from your Google account. Learn <a
          href="https://policies.google.com/technologies/partner-sites"
          target="_blank" rel="noopener noreferrer">how Google uses
          information from sites that use its services</a>.
        </p>
        <p>
          <strong>Ads based on your visit.</strong> Third parties, including
          Google and Meta (the company behind Facebook and Instagram), use
          cookies, pixels, web beacons, and other storage technologies to
          collect or receive information from our website and from other
          places on the internet. They use this information to measure ads,
          and to choose and deliver them. Because you visited our website, you
          may see our ads on Google, YouTube, Facebook, Instagram, and other
          websites and apps.
        </p>
        <p>
          <strong>When you send a form or book a visit.</strong> We share a
          record of it with Meta. The record can include your email address,
          phone number, name, city, state, and ZIP code. These contact details
          are turned into a code (hashed) before they are sent. The record
          also includes your IP address, browser type, the page address, and
          Meta’s cookie or ad click identifier. Google’s ad tag can also
          collect a coded version of an email address that you enter on our
          site. Google and Meta can use the coded details to match you to an
          account you have with them, so that we can measure and improve our
          ads. Meta may also use information about your visits and actions to
          choose the ads and content it shows you, and to improve its own
          products. Meta explains its own use of information in its <a
          href="https://www.facebook.com/privacy/policy/" target="_blank"
          rel="noopener noreferrer">Privacy Policy</a>.
        </p>
        <p>
          <strong>If someone refers you to us.</strong> We also send Meta a
          record with coded versions of the email address and phone number
          they gave us for you, even if you have never visited our website.
        </p>

        <h3 id="your-ad-choices">Your Ad Choices</h3>
        <p>
          You can limit ads that are based on your visits:
        </p>
        <ul>
          <li>
            <strong>Google:</strong> turn off personalized ads in <a
            href="https://adssettings.google.com/" target="_blank"
            rel="noopener noreferrer">Google’s Ad Settings</a>.
          </li>
          <li>
            <strong>Google Analytics:</strong> install <a
            href="https://tools.google.com/dlpage/gaoptout" target="_blank"
            rel="noopener noreferrer">Google’s opt out add-on</a>. It limits
            Analytics in that browser only.
          </li>
          <li>
            <strong>Facebook and Instagram:</strong> change the setting called
            “Activity from other businesses.” <a
            href="https://www.facebook.com/help/568137493302217"
            target="_blank" rel="noopener noreferrer">Meta explains the steps
            here</a>.
          </li>
          <li>
            <strong>Other companies:</strong> open <a
            href="https://www.aboutads.info/choices" target="_blank"
            rel="noopener noreferrer">WebChoices from the Digital Advertising
            Alliance</a>, or read the <a
            href="https://thenai.org/how-to-opt-out/" target="_blank"
            rel="noopener noreferrer">Network Advertising Initiative’s
            guide</a>.
          </li>
          <li>
            <strong>Your phone:</strong> limit ad tracking in your phone’s
            privacy settings.
          </li>
        </ul>
        <p>
          Some choices work only on the browser or device you use to make
          them. They limit ads, but they do not stop the records we send when
          you submit a form or book a visit. You may still see our ads after
          you make these choices.
        </p>

        <h2>How We Share Information</h2>
        <p>
          We share information with service providers that help us run our
          business, such as our CRM, scheduling, email, hosting, analytics,
          and SMS providers, and the marketing agency that helps manage our
          website, CRM, and ads. We also share information with advertising
          companies, such as Google and Meta, as described in “Cookies,
          Analytics &amp; Ads.” We may also disclose information when required
          by law or to protect our rights. <strong>We do not share, sell, or
          rent your SMS consent to third parties for their marketing
          purposes.</strong>
        </p>

        <h2>Your Choices &amp; Rights</h2>
        <ul>
          <li>
            Reply STOP to any text message to opt out of SMS at any time, or
            HELP for assistance.
          </li>
          <li>
            Unsubscribe from marketing emails using the link in any email.
          </li>
          <li>
            Limit ads based on your visits with the links in “Your Ad
            Choices.”
          </li>
          <li>
            Request access to, correction of, or deletion of your information
            by contacting us.
          </li>
        </ul>

        <h2>Data Security</h2>
        <p>
          We use reasonable administrative, technical, and physical safeguards
          to protect your information. No method of transmission or storage is
          completely secure, so we cannot guarantee absolute security.
        </p>

        <h2>Children’s Privacy</h2>
        <p>
          Our website and services are intended for adults. We do not
          knowingly collect personal information from children under 13.
        </p>

        <h2>Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy from time to time. When we do, we
          will revise the “Last updated” date above. Material changes will be
          reflected on this page.
        </p>

        <h2>Contact Us</h2>
        <p>
          Questions about this policy or your information? Contact Countertop
          World LLC at <a
          href="mailto:contact@countertopworldar.com">contact@countertopworldar.com</a>,
          or call our Bryant showroom at <a href="tel:+15014818117">(501) 481-8117</a> or our Rogers showroom at <a
          href="tel:+14799009119">(479) 900-9119</a>.
        </p>
      </main>
    </LegalPageLayout>
  );
}
