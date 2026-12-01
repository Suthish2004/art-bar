import Image from "next/image";
import { Reveal } from "../ui/Reveal";
import type { Portrait } from "../../data/portraits";

export function PortraitStory({ portrait }: { portrait: Portrait }) {
  return <section className="detail-story" aria-labelledby="story-heading"><div className="shell detail-story-inner">
    <Reveal><div className="story-copy"><p className="eyebrow">THE STORY BEHIND IT</p><h2 id="story-heading">PRODUCT<br />STORY</h2><p className="story-quote">“{portrait.storyQuote}”</p></div></Reveal>
    <Reveal delay={.08}><div className="story-body"><p>{portrait.story}</p><p>{portrait.description}</p><p>Drawn on archival cotton paper in the ART BAR studio, then photographed and packed by hand before it travels to you. Medium: {portrait.medium}.</p></div></Reveal>
  </div></section>;
}