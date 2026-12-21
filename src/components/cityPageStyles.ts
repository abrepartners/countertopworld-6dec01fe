// Shared class strings for city pages.
//
// Used in two places:
//   1. CityPageLayout.tsx — the hydrated React page.
//   2. scripts/prerender.mjs — the static HTML snapshot injected into #root
//      for /areas/* routes so raw-HTML crawlers see real content.
//
// Keeping both on the same constants guarantees the pre-hydration paint
// matches the hydrated page (no unstyled flash) and, because this file lives
// under src/, Tailwind's content scan picks up every class so snapshot-only
// classes are never purged from the built CSS. This module must stay
// dependency-free: prerender.mjs imports it via a single-file esbuild
// transform with no bundling.

export const cityStyles = {
  // Page shell (mirrors the CityPageLayout root + section rhythm).
  pageWrap: "min-h-screen bg-obsidian antialiased px-6 lg:px-10 pt-24 pb-24",
  inner: "max-w-[800px] mx-auto",

  // City hero: headline and buttons on the left, a tall stack of big project
  // photos on the right. On desktop the text stays in view while the photos
  // scroll past. On phones the photos follow the buttons.
  heroShell: "min-h-screen bg-obsidian antialiased",
  heroSection: "relative pt-28 pb-20 md:pb-28 px-6 lg:px-10 bg-obsidian",
  heroGrid: "relative z-10 max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-10",
  heroText: "lg:sticky lg:top-28 lg:self-start lg:pt-6 min-w-0",
  heroH1:
    "font-display text-[clamp(2.2rem,5vw,4.5rem)] font-light text-vein-white tracking-tighter leading-[1.05] mb-6",
  heroH1Accent: "font-semibold text-stone-gold",
  heroLead: "text-[17px] md:text-[19px] text-cool-gray font-light leading-relaxed max-w-2xl mb-8",
  heroButtons: "flex flex-wrap gap-4",
  heroPrimaryButton:
    "inline-flex items-center gap-2 px-7 py-3.5 rounded-[6px] text-[14px] font-medium bg-stone-gold text-obsidian hover:bg-stone-gold-light transition-all duration-500 no-underline",
  heroPhoneButton:
    "inline-flex items-center gap-2 px-7 py-3.5 rounded-[6px] text-[14px] font-medium border border-stone-gold/25 text-cool-gray hover:border-stone-gold/50 hover:text-vein-white transition-all duration-500 no-underline",
  heroStack: "min-w-0 flex flex-col gap-4 lg:gap-6",
  heroPhoto: "block w-full h-auto aspect-[3/2] object-cover rounded-[12px] bg-granite",
  heroCaption: "font-mono text-[10px] text-cool-gray tracking-[2px] uppercase",
  heroPhotoSizes: "(min-width: 1400px) 640px, (min-width: 1024px) calc(50vw - 60px), calc(100vw - 48px)",
  staticBody: "px-6 lg:px-10 pb-24", // snapshot-only: text below the hero

  // Hero type for the pages without photos (mirrors their hero sections).
  kicker: "font-mono text-[11px] text-stone-gold tracking-[4px] uppercase mb-4",
  h1: "font-display text-[clamp(2.2rem,6vw,4.5rem)] font-light text-vein-white tracking-tighter leading-[1.05] mb-6",
  heroParagraph:
    "text-[17px] md:text-[19px] text-cool-gray font-light leading-relaxed max-w-2xl mb-6",
  showroomLine: "text-[13px] text-cool-gray font-light mb-12",

  // Editorial sections — shared verbatim with CityPageLayout.
  sectionHeading:
    "font-display text-[clamp(1.4rem,3vw,2.1rem)] font-light text-vein-white tracking-tight leading-tight mb-6",
  sectionHeadingSpacing: "mt-14", // snapshot-only: replaces the wrapper-div gap
  sectionParagraph:
    "text-[15px] md:text-[16px] text-cool-gray font-light leading-relaxed mb-5 last:mb-0",
  inlineLink:
    "text-stone-gold hover:text-stone-gold-light underline underline-offset-4 decoration-stone-gold/30 hover:decoration-stone-gold transition-colors",

  // Gallery: an 800px container, 24px gaps, and 24px page padding below desktop.
  gallerySection: "py-20 md:py-28 bg-obsidian",
  galleryGrid: "grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 gap-6",
  galleryCell: "aspect-[4/3] overflow-hidden rounded-[12px] bg-granite",
  galleryImage: "block w-full h-full object-cover",
  gallerySizes: "(min-width: 1024px) 251px, (min-width: 848px) 388px, (min-width: 480px) calc(50vw - 36px), calc(100vw - 48px)",

  // FAQ (mirrors the FAQ list type styles).
  faqQuestion: "text-[15px] font-medium text-vein-white mt-8 mb-2",
  faqAnswer: "text-[14px] text-cool-gray leading-relaxed mb-4",
};
