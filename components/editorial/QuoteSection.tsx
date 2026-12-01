import Image from "next/image";
import { Reveal } from "../ui/Reveal";

export function QuoteSection() {
  return <section className="quote-section"><div className="quote-art" aria-hidden="true"><Image src="https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=1100&q=85" alt="" width={1100} height={780} sizes="(max-width: 600px) 87vw, 52vw" /></div><Reveal className="quote-copy"><p className="eyebrow">A QUIET REMINDER</p><blockquote>GOOD ART<br />CREATES<br />A BETTER YOU.</blockquote><span>— ART BAR</span></Reveal></section>;
}
