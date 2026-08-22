# ExecPlan: Product Eco-Footprint Engine

## Goal

Deliver a production-oriented Next.js 14 application that accepts a consumer-product photo or text description, estimates carbon, water, and land impact, explains the result in human comparisons, degrades safely, and exports a shareable snapshot.

## Current state

- Observed 2026-08-22: `C:\Users\chaus\OneDrive\Documents\ChatGPT\Multimodal Impact Translators` was an empty Git repository on `master`.
- No existing source, package manager, lockfile, tests, or local instruction files were present.
- The accepted visual concept is `design/footprint-primary-screen.png`.
- No OpenAI, Climatiq, or Upstash environment variables were configured in the active shell.

## Scope

Included: Next.js App Router UI, upload and text workflows, HEIC conversion, image compression, estimator API, strict validation, rate limiting, model structured output, Open Food Facts and Climatiq adapters, deterministic offline/cache fallback, clarification state, Canvas export, accessibility, security headers, policies, tests, and release documentation.

Non-goals: user accounts, payments, persistent photo storage, a scientific LCA certification claim, live production deployment, analytics, or a database.

## Acceptance criteria

1. A user can submit HEIC/JPEG/PNG or a text item, with client compression and a hard 4.5 MB server limit.
2. API input and output are validated, rate limited, time bounded, and return stable error codes.
3. GPT-4o receives image/text input and returns strict structured output when configured.
4. Barcode/brand evidence can enrich estimates through Open Food Facts and Climatiq.
5. Missing providers or network failures return a clearly labeled deterministic fallback.
6. Ambiguous input returns selectable clarification options.
7. The dashboard displays carbon, water, land, a gauge, equivalents, provenance, and mitigation.
8. “Share snapshot” downloads a 1200x630 PNG generated with Canvas.
9. Keyboard, responsive, reduced-motion, lint, typecheck, tests, and production build checks pass.

## Risks and release class

R3: public model-backed API receiving user uploads. Main risks are upload abuse, model/provider cost, misleading environmental precision, prompt injection embedded in images, third-party downtime, and missing production rate-limit credentials. The app fails closed in production when Upstash is absent, never persists uploads, uses timeouts, validates model output, and labels fallback/proxy estimates.

## Design

The client compresses images to a 1200 px maximum, submits multipart data, and renders a discriminated API result: `estimate`, `clarification`, or structured error. The Edge API validates bytes and MIME, enforces Upstash rate limiting, invokes GPT-4o with a strict schema, conditionally queries benchmark providers, recomputes human equivalents deterministically, and falls back to a category-hashed median cache. Provider calls run only where they can improve evidence and are bounded by timeouts.

Rejected: direct browser-to-provider calls (would expose secrets), accepting model JSON without validation, silently inventing precise results when providers fail, and server-side photo persistence.

## Execution sequence

1. Lock design system and contracts.
2. Scaffold the App Router application and shared UI primitives.
3. Implement estimator, benchmark, validation, rate-limit, and fallback modules.
4. Implement photo/text/clarification/result/share flows.
5. Add public policy, product, QA, security, deployment, and rollback artifacts.
6. Verify dependencies, source, build, tests, and rendered behavior.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm audit --omit=dev`, a secret scan, and browser checks at desktop and mobile widths. Compare the final browser screenshot against `design/footprint-primary-screen.png` with visual inspection.

## Deployment and rollback

Target is a Next.js-compatible Edge host such as Vercel. Configure the variables in `.env.example`, deploy the tested commit, verify `/api/health` and the submit flow, then roll back by promoting the last healthy deployment or redeploying the previous commit.

## Progress

- [x] Repository and baseline observed.
- [x] Current provider contracts checked against official documentation.
- [x] Complete primary-screen concept generated.
- [x] Application implemented.
- [x] Verification completed.
- [x] Outcome recorded.

## Decisions

- Keep the user-specified `gpt-4o` default and allow `OPENAI_MODEL` override.
- Treat provider evidence as provenance, not as proof of product-specific cradle-to-grave accuracy.
- Fail closed on missing Upstash credentials in production; allow an in-memory limiter only outside production.
- Do not store photos or estimation history.

## Outcome

Completed locally on 2026-08-22 on `codex/product-eco-footprint-engine`. `npm run qa` passed lint, typecheck, 5 test files with 11 tests, and the Next.js production build. In-app browser verification passed text autocomplete, text estimation, photo conversion/compression, multipart submission, desktop rendering, mobile rendering, and no-horizontal-overflow checks. Canvas PNG encoding and named download are covered by a focused unit test.

Public production release remains blocked by one high-severity advisory group affecting the requested Next.js 14.2.35 framework line. Live OpenAI, Upstash, and Climatiq behavior was not exercised because credentials are absent. No deployment was performed.
