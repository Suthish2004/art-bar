import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: "Art Bar — Art That Holds a Memory",
  description: "Custom portraits and a place to learn the art of drawing.",
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "ART BAR",
    title: "ART BAR — Art That Holds a Memory",
    description: "Custom portraits and a place to learn the art of drawing."
  },
  twitter: {
    card: "summary_large_image",
    title: "ART BAR — Art That Holds a Memory",
    description: "Custom portraits and a place to learn the art of drawing."
  },
  robots: { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ART BAR",
    url: siteUrl
  };

  return <html lang="en"><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} /></body></html>;
}
