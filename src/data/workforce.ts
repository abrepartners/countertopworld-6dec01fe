// Industry-guidance callout (NSI / ISFA): official links and release gate.
// The public sentence itself lives in claims.json (workforceStatement) and is
// used verbatim. Dependency-free so scripts/prerender.mjs and
// scripts/check-release.mjs can load it.
//
// Claim-review gate (docs/release-gates/workforce-claims.md):
// - The official NSI and ISFA links must be opened and confirmed before
//   production, so `linksVerified` stays false until someone does that.
// - The flags below record claims that are NOT approved. Copy must not make
//   any of them while they are false (check-claims also bans the obvious
//   phrasings).
export const WORKFORCE_LINKS = [
  { label: 'Natural Stone Institute (NSI)', url: 'https://www.naturalstoneinstitute.org/' },
  { label: 'International Surface Fabricators Association (ISFA)', url: 'https://www.isfanow.org/' },
] as const;

export const WORKFORCE_RELEASE = {
  linksVerified: false,
  linksVerifiedOn: '',
};

export const WORKFORCE_CLAIMS_GATE = {
  // Any training or apprenticeship program claim. Flip only with new written
  // owner approval of the exact wording.
  trainingProgramClaimsApproved: false,
  nsiAccreditation: false,
  isfaCertification: false,
  // NSI and ISFA memberships are current (the homepage shows member logos).
  membershipsConfirmedCurrent: true,
};
