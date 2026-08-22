# Deployment and rollback

## Recommended target

Vercel or another platform that supports Next.js App Router Edge routes. The current artifact is not approved for production while it remains on Next.js 14.

## Prerequisites

1. Upgrade to a patched Next.js release and repeat verification.
2. Configure all values from `.env.example` in the target environment.
3. Use separate preview and production provider credentials.
4. Confirm the platform supplies a trustworthy client IP header.
5. Update the Open Food Facts user agent with a real operator contact.

## Preview

```powershell
Set-Location -LiteralPath "C:\Users\chaus\OneDrive\Documents\ChatGPT\Multimodal Impact Translators"
npm ci
npm run qa
npx vercel
```

No deployment command was executed in this session.

## Health and smoke checks

1. `GET /api/health` returns `200` and `status: ready`.
2. Submit a text item and a non-sensitive product photo.
3. Confirm `X-RateLimit-*` headers and the thirteenth request in one minute returns `429`.
4. Confirm an invalid image signature returns `400` and an oversized request returns `413`.
5. Confirm the browser can export the snapshot PNG.
6. Inspect headers at the deployed boundary.

## Production promotion

```powershell
npx vercel --prod
```

Promotion is authorized only after the preview checks and release blockers are cleared.

## Rollback

Promote the previous healthy deployment in the host dashboard or redeploy the previous known-good commit. If provider behavior is the incident source, disable the affected key, confirm static fallback behavior in preview, and do not claim benchmark-backed results until the provider path is restored and checked.
