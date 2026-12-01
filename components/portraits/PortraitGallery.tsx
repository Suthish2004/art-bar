"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Reveal } from "../ui/Reveal";

type Portrait = { title: string; detail: string; src: string; alt: string; tilt: number };
const portraits: Portrait[] = [
  { title: "Children", detail: "Graphite portrait", src: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=720&q=85", alt: "Child portrait", tilt: -3 },
  { title: "Pets", detail: "Charcoal portrait", src: "https://images.unsplash.com/photo-1558788353-f76d92427f16?auto=format&fit=crop&w=720&q=85", alt: "Dog portrait", tilt: 1.5 },
  { title: "Couples", detail: "Pencil portrait", src: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=720&q=85", alt: "Couple portrait", tilt: 3 }
];

export function PortraitGallery() {
  const reducedMotion = useReducedMotion();
  return <section id="portraits" className="portrait-gallery section-space"><div className="shell">
    <Reveal><div className="section-top"><div><p className="eyebrow">OUR WORK</p><h2>PORTRAIT GALLERY</h2></div><Link className="arrow-link" href="/portraits">View All <span>→</span></Link></div></Reveal>
    <div className="portrait-cards">{portraits.map((portrait, index) => <motion.article key={portrait.title} className="portrait-card" initial={reducedMotion ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .65, delay: index * .1 }} whileHover={reducedMotion ? undefined : { y: -10, rotate: 0, scale: 1.015 }} style={{ rotate: portrait.tilt }}><div className="portrait-mat"><Image src={portrait.src} alt={portrait.alt} width={720} height={900} sizes="(max-width: 600px) 80vw, 30vw" /></div><div><p>{portrait.detail}</p><h3>{portrait.title}</h3><Link className="arrow-link" href="/portraits">Discover <span>→</span></Link></div></motion.article>)}</div>
  </div></section>;
}
