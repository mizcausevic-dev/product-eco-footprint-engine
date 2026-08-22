# Security and privacy review

Release class: R3 because the public API accepts user uploads and invokes a model provider.

## Trust boundaries

1. Browser input is untrusted.
2. The Edge route validates content type, request size, image size, image signature, and Zod schemas.
3. Client identifiers are hashed before they become Upstash keys.
4. Image text and user text are explicitly treated as evidence, not model instructions.
5. Model output is parsed with a strict structured schema and revalidated before rendering.
6. Provider URLs are fixed in source. User input cannot select an outbound host.

## Controls

- 4.5 MB image ceiling and 6 MB request ceiling
- HEIC, HEIF, JPEG, and PNG allowlist plus magic-byte validation
- 12 requests per minute per hashed client identifier
- production fail-closed behavior when Upstash is missing
- 22-second overall estimator timeout and 4.5-second benchmark timeouts
- no upload persistence, history, accounts, cookies, or analytics
- `Cache-Control: no-store` on API responses
- CSP, framing denial, MIME sniffing protection, referrer policy, and restricted permissions
- stable error taxonomy without provider payloads or secrets
- provider credentials remain server-only

## Residual risks

- Next.js 14 has high-severity advisories that cannot be removed within the requested major version. Public release is blocked.
- Rate limiting depends on correct proxy forwarding. The deployed platform must provide a trustworthy client IP header and strip spoofed values.
- Environmental output can be wrong even when structurally valid. Confidence is not calibration proof.
- Provider processing and retention are governed by the configured account and provider terms.
- The broad static category proxies are operational fallbacks, not scientific medians with product-specific provenance.

## Required pre-production tests

- upgrade Next.js and repeat the full test and audit stack
- exercise a known-positive oversized file, invalid signature, rate limit, timeout, and prompt-injection image
- verify OpenAI data-control settings for the production project
- verify Upstash behavior at the deployed boundary
- run a reference evaluation corpus with qualified LCA review
- inspect deployed response headers and logs for redaction
