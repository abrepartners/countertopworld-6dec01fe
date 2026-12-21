# Claim-review gate: workforce and industry-guidance claims

## Approved now (verbatim only)

`src/data/claims.json` → `workforceStatement`:

> We follow applicable Natural Stone Institute (NSI) and International Surface Fabricators Association (ISFA) industry guidance.

The statement is shown once per page by `WorkforceCallout`, on /builders, /areas/bryant and /areas/rogers. Each callout links to the official NSI and ISFA sites. NSI and ISFA memberships are current.

No other workforce, training or program wording is approved for the website.

## Before production

- [ ] Open https://www.naturalstoneinstitute.org/ and https://www.isfanow.org/. Confirm both are the official sites and that they make sense as links.
- [ ] Set `WORKFORCE_RELEASE.linksVerified = true` and `linksVerifiedOn` (YYYY-MM-DD) in `src/data/workforce.ts`.
- [ ] Run `npm run build && npm run check:release`.

## Not approved: needs evidence and new written approval

Each item below is tracked as `false` in `WORKFORCE_CLAIMS_GATE` (`src/data/workforce.ts`). `check-claims` bans the obvious phrasings.

| Claim | Status | Evidence needed |
|---|---|---|
| Any training or apprenticeship program claim (registration, sponsorship, enrollment, program details) | Not approved | Written owner approval of exact wording, with supporting records |
| Government endorsement of Countertop World | Never. Do not imply it | — |
| NSI accreditation | Not claimed | Accreditation record |
| ISFA certification | Not claimed | Certification record |
| Membership seals (the homepage credentials strip shows NSI Member and ISFA Member logos) | Memberships current | Keep membership current; confirm logo-use terms if either association asks |

Internal correspondence, paperwork and identifiers must never be committed or published.
