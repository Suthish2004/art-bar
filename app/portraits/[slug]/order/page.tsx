import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "../../../../components/layout/Header";
import { Footer } from "../../../../components/layout/Footer";
import { PortraitOrderForm } from "../../../../components/portraits/PortraitOrderForm";
import { portraits } from "../../../../data/portraits";
import { getPublishedPortrait } from "../../../../lib/cms/public";

type PageProps = {
  params: { slug: string };
  searchParams: { size?: string; finish?: string; people?: string };
};

export function generateStaticParams() {
  return portraits.map((portrait) => ({ slug: portrait.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const portrait = await getPublishedPortrait(params.slug);
  return { title: portrait ? `Order ${portrait.title} — ART BAR` : "Portrait order — ART BAR" };
}

export default async function PortraitOrderPage({ params, searchParams }: PageProps) {
  const portrait = await getPublishedPortrait(params.slug);
  if (!portrait) notFound();

  return <>
    <Header variant="page" current="portraits" />
    <main className="page-main order-page">
      <nav className="detail-breadcrumb shell" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <Link href="/portraits">Portraits</Link><span aria-hidden="true">/</span>
        <Link href={`/portraits/${portrait.slug}`}>{portrait.title}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">Order</span>
      </nav>
      <PortraitOrderForm portrait={portrait} initialSelection={searchParams} />
    </main>
    <Footer />
  </>;
}