# Footprint

Footprint is a Next.js 14 consumer-product impact estimator. It accepts a photo or text description, validates the input at an Edge API boundary, and returns carbon, water, land, human comparisons, provenance, and a practical mitigation step.

Status: the public GitHub Pages preview is configured to run deterministic local category proxies. The full Next.js API remains in this repository but requires a Next.js host and provider credentials. Live provider behavior was not exercised in this workspace because provider credentials are not configured.

- Repository: <https://github.com/mizcausevic-dev/product-eco-footprint-engine>
- Interactive preview: <https://mizcausevic-dev.github.io/product-eco-footprint-engine/>

The Pages preview is intentionally explicit about its boundary: it does not send photos to a recognition provider or imply that static proxies are product-specific measurements.

## What is implemented

- HEIC, HEIF, JPEG, and PNG intake with client-side HEIC conversion and `browser-image-compression` downsampling to 1200 px
- Multipart and JSON API input with a hard 4.5 MB image limit and file signature checks
- GPT-4o image/text input through the Responses API with strict Zod structured output
- Interactive clarification for ambiguous products
- Open Food Facts barcode identity lookup and optional Climatiq weight-factor enrichment
- Upstash Redis fixed-window rate limiting, 12 requests per minute per hashed client identifier
- Fail-closed production behavior when Upstash is missing
- Deterministic local fallback for 50 everyday items using broad category proxies
- Accessible metric rail, gauge, comparison rows, source warnings, and Canvas PNG export
- Privacy, terms, robots, sitemap, health endpoint, CSP, and security headers

## Local setup

Requirements: Node.js 20.9 or newer and npm.

```powershell
Set-Location -LiteralPath "C:\Users\chaus\OneDrive\Documents\ChatGPT\Multimodal Impact Translators"
Copy-Item -LiteralPath ".env.example" -Destination ".env.local"
npm install
npm run dev
```

Open `http://localhost:3000`.

To run the GitHub Pages version locally:

```powershell
npm run preview:dev
```

Do not paste credentials into source control. Add values to `.env.local`:

- `OPENAI_API_KEY`: required for live image recognition and model estimates
- `OPENAI_MODEL`: defaults to the user-requested `gpt-4o`
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: required in production
- `CLIMATIQ_API_KEY`: optional carbon-factor enrichment
- `CLIMATIQ_DATA_VERSION`: defaults to `^34`
- `NEXT_PUBLIC_SITE_URL`: deployed canonical origin
- `OPEN_FOOD_FACTS_USER_AGENT`: deployed product name plus operator contact URL or email

## API contract

`POST /api/estimate-footprint`

JSON request:

```json
{
  "query": "cotton t-shirt",
  "clarification": "cotton"
}
```

Multipart request fields:

- `image`: HEIC, HEIF, JPEG, or PNG, maximum 4.5 MB
- `query`: optional product context
- `clarification`: optional answer to a prior prompt

The response discriminator is `status`:

- `estimate`: canonical `FootprintResponse` plus source and warning metadata
- `clarification`: a question with 2 to 4 options
- `error`: stable code, safe message, retryable flag, and request ID

The canonical Zod contract lives in `lib/contracts.ts`. Responses are never cached.

## Verification

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm audit --omit=dev
```

The latest recorded QA status is in `QA_MATRIX.md`. The design concept and implementation evidence are under `design/` and `docs/evidence/`.

## Accuracy boundary

Footprint is a directional estimator, not a certified lifecycle assessment, environmental product declaration, or carbon-accounting record. Static fallback values are broad category proxies. Climatiq factors are used only when a compatible weight-based factor and estimated mass are available. Open Food Facts is used for identity evidence, not silently treated as a complete lifecycle record.

## Deployment and rollback

See `docs/DEPLOYMENT.md`. Next.js 14 currently has unresolved framework advisories in npm audit. That is a production release blocker even though the user requested Next.js 14. Upgrade to a patched framework line before public launch.
