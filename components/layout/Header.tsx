import Link from "next/link";
import { AuthNavigation } from "../auth/AuthNavigation";
import { whatsappMessages, whatsappUrl } from "../../lib/whatsapp";

type HeaderProps = { variant?: "overlay" | "page"; current?: string };

const navItems = [
  { label: "Home", href: "/", key: "home" },
  { label: "Portraits", href: "/portraits", key: "portraits" },
  { label: "Classes", href: "/courses", key: "courses" },
  { label: "About", href: "/#about", key: "about" },
  { label: "Journal", href: "/#journal", key: "journal" },
  { label: "Contact", href: "/#contact", key: "contact" }
];

export function Header({ variant = "overlay", current }: HeaderProps = {}) {
  return <header className={variant === "page" ? "site-header page-header" : "site-header"}>
    <div className="shell nav-shell">
      <Link className="wordmark" href="/" aria-label="ART BAR home">ART BAR<span>PORTRAITS · CLASSES · CREATIVE LIFE</span></Link>
      <nav aria-label="Main navigation">{navItems.map((item) => item.key === "contact"
        ? <a key={item.key} href={whatsappUrl(whatsappMessages.general())} target="_blank" rel="noopener noreferrer">{item.label}</a>
        : <Link key={item.key} href={item.href} className={current === item.key ? "current" : undefined} aria-current={current === item.key ? "page" : undefined}>{item.label}</Link>)}</nav>
      <div className="nav-account"><AuthNavigation /></div>
      <Link className="nav-cta" href="/portraits">Get Started <span>→</span></Link>
    </div>
  </header>;
}
