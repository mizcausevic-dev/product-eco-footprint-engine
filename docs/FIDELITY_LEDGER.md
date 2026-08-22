# Visual fidelity ledger

Accepted concept: `design/footprint-primary-screen.png`, 1536x1024.

Final implementation evidence: `docs/evidence/footprint-desktop-final.png` and `docs/evidence/footprint-mobile-final.png`.

Browser method: Codex in-app browser against `http://127.0.0.1:4177`, with desktop CSS viewport set to 1536x1024 and mobile viewport set to 390x844. The in-app browser exported the desktop bitmap at 1342x1024 even though `window.innerWidth` reported 1536. That native-width mismatch is a browser tooling limitation, not an application layout claim.

| Comparison point | Concept | Render | Disposition |
|---|---|---|---|
| Palette | Chalk white, ink, moss, rust, lake, celery | Same token family and contrast hierarchy | Matched |
| Layout | Asymmetric input/result split with one framed workspace | Same split at desktop and stacked flow on mobile | Matched |
| Typography | Editorial serif display with crisp sans controls | Georgia-led display and deliberate sans control sizes | Matched within available local fonts |
| Metric rail | Three pale cells with icons, large values, colored scales | Same anatomy, borders, spacing, and semantic colors | Matched |
| Gauge and equivalents | Large semicircle plus three human comparisons | Same information and visual hierarchy | Matched |
| Input state | Photo selected, dropzone, autocomplete, and clarification shown together | The tested result state uses Text mode; photo and clarification exist as separate interactive states | Intentional functional-state deviation |
| Result data | 82% model example with 8.1 kg, 2,700 L, 2.4 m² | 42% static proxy with 8.7 kg, 2,425 L, 2.1 m² | Intentional truthful-data deviation because live model credentials are absent |
| Product illustration | Small shirt sketch | Restrained leaf mark | Intentional deviation; app has no product-specific generated asset after dynamic recognition |
| Footer actions | Share and reset at result bottom | Same actions and control styling | Matched |
| Responsive | Implied stacked mobile continuation | Verified at 390x844 with no horizontal overflow | Matched |

## Above-the-fold copy diff

No unapproved eyebrow, kicker, proof badge, fake claim, or marketing section was added. Required product headline, explanatory copy, mode labels, input labels, metric labels, metaphor, mitigation, provenance, privacy, share, and reset copy are preserved. Data-dependent product values and source labels change honestly with the returned estimate mode.

## Material defects fixed during browser QA

1. Development CSP blocked Next.js hydration. `unsafe-eval` is now allowed only in development; production remains restricted.
2. Cross-realm `instanceof File` rejected a valid multipart upload. The route now uses the stable FormData union boundary.
3. Debounced suggestions could reopen after blur and cover the primary action. List visibility now follows real input focus.
4. Raw data-URL download was replaced with PNG Blob export and object URL cleanup.

The implementation is faithfully verified against the accepted design within the documented dynamic-state and screenshot-tool limitations. No remaining visual issue blocks local handoff.
