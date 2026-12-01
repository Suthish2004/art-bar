import { Reveal } from "../ui/Reveal";
import type { Portrait } from "../../data/portraits";

const items = [
  { title: "The original drawing", copy: "One hand-drawn portrait on 300gsm archival cotton paper, signed and dated in pencil." },
  { title: "A signed care card", copy: "Notes on handling, framing and storing your drawing so it lasts for decades." },
  { title: "A digital proof", copy: "A high-resolution scan of the finished artwork, sent to your email for safe keeping." },
  { title: "Insured shipping", copy: "Rolled in a rigid art tube and insured in transit anywhere in India." }
];

export function PortraitIncludes({ portrait }: { portrait: Portrait }) {
  return <section className="includes-band" aria-labelledby="includes-heading"><div className="shell">
    <Reveal><div className="section-top"><div><p className="eyebrow">WHAT YOU RECEIVE</p><h2 id="includes-heading">IN THE PACKAGE</h2></div><p className="section-note">Every {portrait.category.toLowerCase()} commission includes the following.</p></div></Reveal>
    <div className="includes-grid">{items.map((item, index) => <Reveal key={item.title} delay={index * .05}><article className="include-item"><h3>{item.title}</h3><p>{item.copy}</p></article></Reveal>)}</div>
  </div></section>;
}