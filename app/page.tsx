import { Header } from "../components/layout/Header";
import { HeroSection } from "../components/hero/HeroSection";
import { PortraitGallery } from "../components/portraits/PortraitGallery";
import { ArtToolsSection } from "../components/editorial/ArtToolsSection";
import { PaperLayers } from "../components/editorial/PaperLayers";
import { Logo3D } from "../components/editorial/Logo3D";
import { CoursePreview } from "../components/courses/CoursePreview";
import { QuoteSection } from "../components/editorial/QuoteSection";
import { CTASection } from "../components/editorial/CTASection";
import { JournalPreview } from "../components/editorial/JournalPreview";
import { Footer } from "../components/layout/Footer";

export default function Home() {
  return <main><Header /><HeroSection /><PortraitGallery /><ArtToolsSection /><PaperLayers /><Logo3D /><CoursePreview /><QuoteSection /><CTASection /><JournalPreview /><Footer /></main>;
}
