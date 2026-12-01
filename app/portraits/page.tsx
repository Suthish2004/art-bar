import type { Metadata } from "next";
import { Header } from "../../components/layout/Header";
import { Footer } from "../../components/layout/Footer";
import { PortraitCatalogue } from "../../components/portraits/PortraitCatalogue";
import { getPublishedPortraits } from "../../lib/cms/public";

export const metadata: Metadata = {
  title: "Portrait Catalogue — ART BAR",
  description: "Browse every ART BAR commission: people, couples, family, children, pets and fully custom hand-drawn portraits. Filter by category and choose your size, finish and price.",
  alternates: { canonical: "/portraits" }
};

export default async function PortraitsPage() {
  const portraits = await getPublishedPortraits();
  return <><Header variant="page" current="portraits" /><main className="page-main"><PortraitCatalogue portraits={portraits} /></main><Footer /></>;
}