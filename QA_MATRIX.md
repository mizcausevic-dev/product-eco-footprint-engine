# QA matrix

Recorded 2026-08-25 in `C:\Users\chaus\OneDrive\Documents\ChatGPT\Multimodal Impact Translators`.

| Surface | Evidence | Status |
|---|---|---|
| TypeScript | `npm run typecheck` | Passed, exit 0 |
| Lint | `npm run lint` | Passed, exit 0, no warnings |
| Unit/API tests | `npm run qa` | Passed, 5 files and 11 tests |
| Production build | `npm run build` | Passed, 9 routes generated |
| Text autocomplete | In-app browser, `cotton t-shirt` | Passed, combobox and option observed |
| Text estimate | In-app browser, static fallback | Passed, canonical result rendered |
| Photo select/compression | In-app browser with generated concept PNG | Passed, 0.12 MB JPEG-ready file observed |
| Multipart estimate | In-app browser after realm-safe FormData fix | Passed, result rendered |
| Clarification UI | Source and schema inspection | Implemented; live model branch not exercised |
| Canvas export | Browser click produced no console error; PNG Blob, filename, and anchor click covered by unit test | Passed in unit test; in-app browser did not expose the download event |
| Desktop visual | 1536x1024 in-app browser | Passed with evidence screenshot |
| Mobile visual | 390x844 in-app browser | Passed, no horizontal overflow |
| GitHub Pages build | `GITHUB_ACTIONS=true npm run build:preview` | Passed, repository-prefixed asset paths emitted |
| Pages text estimate | Local Vite preview, `cotton t-shirt` | Passed, deterministic proxy rendered with explicit static-mode warning |
| Pages workflow | `actionlint .github/workflows/pages.yml` | Passed, exit 0; action dependencies pinned to commit SHAs |
| First Pages run | GitHub Actions run `32910645438` | Failed at `npm ci`; exposed Node 20 engine mismatch and missing Linux optional lock entries; remediation applied before rerun |
| Keyboard/semantics | Browser DOM roles and labels | Passed for mode controls, combobox, input, actions, and result region |
| Reduced motion | CSS media rule inspection | Implemented |
| Production rate limit | Source and API test environment | Implemented; live Upstash not exercised |
| OpenAI structured output | Typecheck and source inspection | Implemented; live credentials absent |
| Climatiq/Open Food Facts | Source validation against official docs | Implemented; live credential/barcode path not exercised |
| Dependency audit | `npm audit --omit=dev` | One high-severity Next.js 14 framework blocker remains |
| Live Pages deployment | GitHub Actions run `32911011406`, commit `adae873` | Passed, build and deploy jobs completed successfully |
| Live HTTPS boundary | GitHub Pages plus direct asset checks | Passed, page, JavaScript, and CSS returned HTTP 200 with HTTPS enforced |
| Live interactive flow | In-app browser at public URL, `cotton t-shirt` | Passed, result and proxy warning rendered with no console errors or warnings |

Do not convert implemented-only rows into verified provider claims until a credentialed preview is exercised.
