import Link from "next/link";

export const metadata = { title: "Privacy | Footprint" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <Link className="text-sm font-semibold text-moss underline-offset-4 hover:underline" href="/">
        Back to Footprint
      </Link>
      <h1 className="mt-10 font-display text-5xl leading-tight">Privacy</h1>
      <div className="mt-8 space-y-6 text-base leading-7 text-ink/75">
        <p>Footprint processes the product photo or text you submit only to generate the requested estimate.</p>
        <p>
          This application does not intentionally retain uploads, create user profiles, or use analytics cookies. Requests may be processed by OpenAI and, when relevant, product identity or emissions benchmark providers.
        </p>
        <p>
          Hosting and API providers may retain operational logs under their own terms. Do not upload images containing people, private documents, addresses, payment data, or other sensitive information.
        </p>
        <p>Contact the site operator listed by the deployed service for access or deletion questions.</p>
      </div>
    </main>
  );
}
