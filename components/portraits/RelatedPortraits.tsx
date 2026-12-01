import Link from "next/link";
import { Reveal } from "../ui/Reveal";
import { PortraitCard } from "./PortraitCard";
import type { Portrait } from "../../data/portraits";

export function RelatedPortraits({ portraits }: { portraits: Portrait[] }) {
  if (portraits.length === 0) return null;
  return <section className="related-band" aria-labelledby="related-heading"><div className="shell">
    <Reveal><div className="section-top"><div><p className="eyebrow">YOU MAY ALSO LIKE</p><h2 id="related-heading">RELATED<br />PORTRAITS</h2></div><Link className="arrow-link" href="/portraits">All portraits <span aria-hidden="true">→</span></Link></div></Reveal>
    <div className="catalogue-grid related-grid">{portraits.map((portrait, index) => <PortraitCard key={portrait.slug} portrait={portrait} index={index} />)}</div>
  </div></section>;
}