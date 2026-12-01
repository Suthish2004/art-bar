"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Reveal } from "../ui/Reveal";

export function PaperLayers() {
  const reducedMotion = useReducedMotion();
  return <section id="about" className="paper-section section-space"><div className="shell paper-layout"><Reveal><div className="paper-copy"><p className="eyebrow">THE ART BAR STORY</p><h2>MORE THAN ART,<br />A COMMUNITY</h2><p>ART BAR is a creative space where portraits, people and passion meet. We believe art makes memories more meaningful.</p><a href="#journal" className="arrow-link">Our story <span>→</span></a></div></Reveal><motion.div className="paper-stack" initial={reducedMotion ? false : { opacity: 0, x: 28 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .8 }}><div className="paper-shadow" /><div className="paper-back" /><div className="paper-photo"><Image src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=85" alt="Portrait pinned to layered canvas paper" width={900} height={1160} sizes="(max-width: 600px) 70vw, 320px" /><span>ART<br />BAR</span></div><div className="paper-note">Every face<br />carries a story.</div></motion.div></div></section>;
}
