import Image from "next/image";
import { Reveal } from "../ui/Reveal";
import { whatsappMessages, whatsappUrl } from "../../lib/whatsapp";

export function CTASection() {
  return <section className="final-cta" id="start"><div className="cta-ribbon ribbon-one" /><div className="cta-ribbon ribbon-two" /><div className="shell cta-layout"><Reveal><div className="cta-copy"><p className="eyebrow">START YOUR JOURNEY</p><h2>TURN YOUR PHOTO<br />INTO A MASTERPIECE</h2><p>Custom hand-drawn portraits made with love and detail.</p><a className="button button-dark" href={whatsappUrl(whatsappMessages.portraitOrder())} target="_blank" rel="noopener noreferrer">Order Now <span>→</span></a></div></Reveal><div className="cta-object"><div className="cta-frame"><Image src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=85" alt="A pencil style portrait in a wooden frame" width={800} height={1000} sizes="(max-width: 600px) 170px, 245px" /></div><div className="stone-pedestal" /></div></div></section>;
}
