# Application manifest

| Field | Value |
|---|---|
| Product | Footprint |
| Status | Public static preview live; full API is a local release candidate |
| Repository | <https://github.com/mizcausevic-dev/product-eco-footprint-engine> |
| Local checkout | `C:\Users\chaus\OneDrive\Documents\ChatGPT\Multimodal Impact Translators` |
| Branch | `codex/product-eco-footprint-engine` |
| Framework | Next.js 14.2.35, App Router |
| Runtime | Edge for estimate and health APIs |
| UI | React 18, Tailwind CSS, Lucide |
| Validation | Zod 4 |
| Model | `gpt-4o` by default, configurable with `OPENAI_MODEL` |
| Rate limit | Upstash fixed window, 12 requests per 60 seconds |
| Max image | 4.5 MB after client processing |
| Persistent storage | None |
| Analytics | None |
| Build output | `.next` for the full app; `dist-preview` for GitHub Pages |
| Deployment | <https://mizcausevic-dev.github.io/product-eco-footprint-engine/> via GitHub Actions |

## Routes

- `/`: estimator application
- `/api/estimate-footprint`: validated estimate endpoint
- `/api/health`: configuration readiness signal
- `/privacy`, `/terms`: public disclosures
- `/robots.txt`, `/sitemap.xml`, `/icon.svg`: discovery assets

## Data processors

- OpenAI when `OPENAI_API_KEY` is configured
- Upstash when production rate limiting is configured
- Climatiq when benchmark enrichment is configured
- Open Food Facts when a valid barcode is extracted

## Release blockers

- Next.js 14.2.35 has unresolved high-severity framework advisories in the current npm advisory database.
- Live provider calls are unverified because credentials are absent.
- Static proxy values need a qualified methodology review before they support public quantitative claims.
