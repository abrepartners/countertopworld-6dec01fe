# Release gate: /knowledge/silica-silicosis-countertop-fabrication

The guide ships as a **noindex draft**: it is left out of the sitemap and shows a visible draft notice. It stays that way until every row below is checked by someone who opened the source, and the owner and safety staff approve the text.

`npm run check:release` fails until this gate is cleared. It is not part of `npm run build`, so preview deployments still work.

## Why the gate exists

The sources could not be opened from the environment where the guide was drafted, because the network blocked cdc.gov and osha.gov. An independent review also could not confirm the two 2026 CDC/NIOSH documents supplied for the guide:
- the bulletin URL;
- publication "2026-101".

The OSHA/NIOSH hazard alert the reviewer knew of is NIOSH 2015-106 / OSHA 3768, *Worker Exposure to Silica during Countertop Manufacturing, Finishing and Installation*. If a 2026 document cannot be opened, replace or remove that citation.

## Source verification table

For each row, open the source and confirm that it supports the statement. Then set the exact title and URL in `src/data/silicaGuide.ts`.

| # | Guide statement (summary) | Cited source | Check | Verified by / date |
|---|---|---|---|---|
| 1 | Silicosis is lung scarring caused by respirable crystalline silica, cannot be reversed, and has no cure | OSHA "Silica, Crystalline" page | Wording, and the exact page title | |
| 2 | OSHA links silica exposure to lung cancer, COPD, and kidney disease | OSHA "Silica, Crystalline" page | All three are listed | |
| 3 | OSHA and NIOSH have published guidance on silica in countertop / engineered stone fabrication and installation | CDC/NIOSH 2026 bulletin URL; hazard alert PDF URL | Both URLs load; exact titles, numbers and dates; scope of each document | |
| 4 | PEL is 50 µg/m³ and action level is 25 µg/m³, both 8-hour TWA | 29 CFR 1910.1053; 29 CFR 1926.1153 | Values and units | |
| 5 | The standards address wet methods and local exhaust, exposure assessment, respirators, housekeeping (no dry sweeping or compressed air), a written exposure control plan, training, and medical surveillance above thresholds | 1910.1053; 1926.1153 | Each element; the medical-surveillance triggers | |
| 6 | NIOSH guidance recommends considering lower-silica materials in addition to dust controls | CDC/NIOSH bulletin or hazard alert | The statement appears in the NIOSH source | |
| 7 | Engineered quartz is typically high in crystalline silica; natural stones vary; porcelain can contain crystalline silica | NIOSH sources | Supported, and not overstated | |
| 8 | Dust is created during fabrication, installation and later disturbance; ordinary use does not cut, grind, drill or sand the surface | NIOSH / OSHA sources | Consistent with the agencies' framing; no health guarantee implied | |
| 9 | SDS Section 3 (hazardous ingredients, ranges, disclosure thresholds) and Section 8 (exposure controls) | OSHA Hazard Communication (29 CFR 1910.1200, Appendix D) | Section numbering and content | |

## Content review (owner + safety staff)

- [ ] No medical advice or health guarantees.
- [ ] No material is described as silica-free or dust-free.
- [ ] Company statements on the guide are limited to the owner-approved callout (`claims.json` `safetyStatement`, verbatim).
- [ ] Tone is factual, with no scare language.

## To release

1. In `src/data/silicaGuide.ts`, set `SILICA_GUIDE_RELEASE`:
   - `sourcesVerified: true`;
   - `safetyReviewApproved: true`;
   - `reviewedOn` to the **actual** date the sources were reviewed (YYYY-MM-DD).
2. Add `https://countertopworldar.com/knowledge/silica-silicosis-countertop-fabrication` to `public/sitemap.xml`.
3. Run `npm run build && npm run check:seo && npm run check:release`. All three must pass.
