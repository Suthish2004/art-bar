import Link from "next/link";
import { whatsappMessages, whatsappUrl } from "../../lib/whatsapp";

const footerLinks = ["Home", "Portraits", "Classes", "About", "Contact"];
const supportLinks = ["FAQ", "Shipping", "Returns", "Terms", "Privacy"] as const;
/** What each Support link asks about in its prefilled WhatsApp message. */
const supportTopics: Record<(typeof supportLinks)[number], string> = {
  FAQ: "ART BAR's portraits or classes",
  Shipping: "shipping and delivery",
  Returns: "returns and changes to an order",
  Terms: "your terms and conditions",
  Privacy: "privacy and how my details are used"
};

export function Footer() {
  return <footer id="contact">
    <div className="shell footer-grid">
      <div className="footer-brand"><Link className="wordmark" href="/">ART BAR<span>PORTRAITS · CLASSES · CREATIVE LIFE</span></Link><p>Quietly made for people who keep stories close.</p><div className="social-links"><a href="#instagram" aria-label="Instagram">◎</a><a href="#youtube" aria-label="YouTube">◉</a><a href="#pinterest" aria-label="Pinterest">◌</a></div></div>
      <div><h3>Explore</h3>{footerLinks.map((link) => link === "Contact"
        ? <a href={whatsappUrl(whatsappMessages.general())} target="_blank" rel="noopener noreferrer" key={link}>{link}</a>
        : <Link href={link === "Portraits" ? "/portraits" : `/#${link.toLowerCase()}`} key={link}>{link}</Link>)}</div>
      <div><h3>Support</h3>{supportLinks.map((link) => <a href={whatsappUrl(whatsappMessages.support(supportTopics[link]))} target="_blank" rel="noopener noreferrer" key={link}>{link}</a>)}</div>
      <div className="footer-note"><p>ART IS A MEMORY YOU CAN HOLD.</p><i>More than art,<br />a brighter you.</i></div>
    </div>
    <div className="shell footer-bottom"><span>© 2026 ART BAR. All rights reserved.</span><span>Made with ♥ for creators</span></div>
  </footer>;
}
