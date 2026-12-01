import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../../components/layout/Header";
import { Footer } from "../../../components/layout/Footer";
import { PortraitDetail } from "../../../components/portraits/PortraitDetail";
import { PortraitStory } from "../../../components/portraits/PortraitStory";
import { PortraitProcess } from "../../../components/portraits/PortraitProcess";
import { PortraitIncludes } from "../../../components/portraits/PortraitIncludes";
import { PortraitReviews } from "../../../components/portraits/PortraitReviews";
import { RelatedPortraits } from "../../../components/portraits/RelatedPortraits";
import { getRelatedPortraits, portraits } from "../../../data/portraits";
import { getPublishedPortrait, getPublishedPortraits } from "../../../lib/cms/public";

type PageProps = { params: { slug: string } };

export function generateStaticParams() {
  return portraits.map((portrait) => ({ slug: portrait.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const portrait = await getPublishedPortrait(params.slug);
  if (!portrait) return { title: "Portrait not found — ART BAR" };
  return {
    title: `${portrait.title} — ${portrait.category} Portrait — ART BAR`,
    description: portrait.summary,
    alternates: { canonical: `/portraits/${portrait.slug}` },
    openGraph: {
      type: "website",
      title: `${portrait.title} — ART BAR`,
      description: portrait.summary,
      images: [{ url: portrait.image, alt: portrait.imageAlt }]
    },
    twitter: { card: "summary_large_image", title: `${portrait.title} — ART BAR`, description: portrait.summary, images: [portrait.image] }
  };
}

export default async function PortraitDetailPage({ params }: PageProps) {
  const portrait = await getPublishedPortrait(params.slug);
  if (!portrait) notFound();
  const related = await getPublishedPortraits();
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: portrait.title,
    description: portrait.description,
    image: [portrait.image, ...portrait.gallery.map((image) => image.src)],
    category: `${portrait.category} portrait`,
    brand: { "@type": "Brand", name: "ART BAR" },
    offers: { "@type": "Offer", priceCurrency: "INR", price: portrait.basePrice.toFixed(2) }
  };
  return <>
    <Header variant="page" current="portraits" />
    <main className="page-main">
      <nav className="detail-breadcrumb shell" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/portraits">Portraits</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{portrait.title}</span>
      </nav>
      <PortraitDetail portrait={portrait} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <PortraitStory portrait={portrait} />
      <PortraitProcess />
      <PortraitIncludes portrait={portrait} />
      <PortraitReviews portrait={portrait} />
      <RelatedPortraits portraits={getRelatedPortraits(portrait).map((item) => related.find((published) => published.slug === item.slug)).filter((item): item is typeof portrait => Boolean(item))} />
    </main>
    <Footer />
  </>;
}