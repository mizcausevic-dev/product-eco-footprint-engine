# Footprint product one-sheet

## Header and proof

Status: Local only. No live URL or remote repository was verified.

Differentiator: multimodal product recognition translated into human-scale comparisons, with provenance labels and deterministic fallback.

| KPI | Observed value |
|---|---|
| Remote repository count | Not measured |
| Verified live surfaces | 0 |
| Best keyword difficulty | Not measured |
| Highest CPC | Not measured |

## What it is, three ways

Technical: a Next.js App Router client compresses a photo or submits text to an Edge route. The route validates bytes and schemas, rate limits the caller, asks GPT-4o for strict structured output, optionally enriches identity or carbon evidence, recomputes comparisons, and returns a stable response envelope.

Teenage-simple: take a photo of something you might buy. The app estimates how much carbon, water, and land it could take, then explains those numbers using driving, drinking water, phone charging, and shower time.

Business problem: sustainability numbers are hard for consumers to interpret and risky for publishers to present without caveats. Footprint gives campaigns and product experiences a clear interaction while keeping uncertainty, source type, and fallback status visible.

## How it works

```text
photo or text
    |
client conversion and compression
    |
validated, rate-limited Edge API
    |
GPT-4o recognition -> optional product and factor evidence
    |
Zod validation -> deterministic equivalents -> provenance labels
    |
dashboard, clarification, or safe fallback
```

Inputs: HEIC, HEIF, JPEG, PNG, or a 2 to 180 character query. Outputs: category, confidence, metrics, equivalents, mitigation, sources, warnings, and request ID. Failure behavior is explicit and locally deterministic.

## Business verticals

- Sustainable retail content: publisher or retailer engagement tool. Trigger is a campaign needing an interactive alternative to static claims. Main constraint is substantiation.
- Education: teacher or museum explainer. Trigger is a lifecycle or consumption unit. Main constraint is age-appropriate uncertainty language.
- Employee sustainability programs: internal campaign widget. Trigger is an engagement initiative. Main constraint is privacy and avoiding performance claims.
- Brand research prototype: sustainability team tests whether comparisons improve comprehension. Trigger is a planned product-impact communication. Main constraint is qualified LCA review before external claims.

## SEO, GEO, and AEO opportunity

No Ahrefs data was requested or refreshed. Research backlog: product carbon footprint calculator, water footprint of products, clothing footprint calculator, electronics carbon footprint, and lifecycle impact comparison. Each needs real volume, difficulty, CPC, intent, and traffic-potential evidence before prioritization.

## Competitors and substitutes

Direct alternatives include product footprint calculators. Indirect substitutes include static impact tables, brand-specific sustainability pages, consultant-led LCAs, and generic model prompts. The possible moat is an evidence-graded comparison layer, a calibrated product taxonomy, reusable embeds, and an evaluation corpus. That moat is predicted, not yet built.

## Four-blog pipeline

Drafts and channel derivatives are in `docs/product/content/`.

## Hey Miz, advancement notes

The strongest productization path is a white-label publisher and campaign widget, not a consumer destination on day one. The API surface is credible after rate-limit, calibration, and data licensing work. SaaS can follow with branded embeds, usage dashboards, and approved factor libraries.

Likely buyer: sustainability communications lead, educational publisher, or agency campaign team. Pricing hypotheses need interviews; a sensible test is a paid pilot with a fixed evaluation scope before usage pricing.

Highest-value missing proof: agreement against 30 to 50 qualified reference products and measured improvement in user comprehension. Build that next. Do not build accounts, social feeds, or a giant consumer catalog before calibration and distribution proof.
