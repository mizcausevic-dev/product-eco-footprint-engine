import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Footprint | Make product impact tangible",
  description:
    "Estimate the carbon, water, and land footprint of an everyday product from a photo or text description.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Footprint | Make product impact tangible",
    description: "Turn product lifecycle estimates into comparisons you can actually feel.",
    type: "website",
    url: "/"
  },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fcfdf9"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
