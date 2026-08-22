import Link from "next/link";

export const metadata = { title: "Terms | Footprint" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link className="text-sm font-semibold text-moss underline-offset-4 hover:underline" href="/">
        Back to Footprint
      </Link>
      <h1 className="mt-10 font-display text-5xl leading-tight">Terms of use</h1>
      <div className="mt-8 space-y-6 text-base leading-7 text-ink/75">
        <p>
          Footprint provides directional environmental estimates for education and purchase reflection. Results are not certified lifecycle assessments, carbon-accounting records, environmental product declarations, or regulatory advice.
        </p>
        <p>
          Estimates can vary materially with product composition, mass, origin, manufacturing, transport, use, and disposal. Confirm important decisions with a qualified lifecycle assessment professional and product-specific evidence.
        </p>
        <p>You may not use the service to upload unlawful content, probe the service, evade limits, or impose unreasonable load.</p>
      </div>
    </main>
  );
}
