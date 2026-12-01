"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { whatsappMessages, whatsappUrl } from "../../lib/whatsapp";

const HeroPortraitScene = dynamic(() => import("../three/HeroPortraitScene"), { ssr: false, loading: () => <div className="scene-loading" aria-hidden="true" /> });

const PORTRAIT_SRC = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1100&q=88";

export function HeroSection() {
  const reducedMotion = useReducedMotion();
  // Once the print is rendered inside the 3D frame (so it moves with it), fade out the flat HTML copy.
  // The HTML image stays in the DOM for screen readers, SEO and as a no-WebGL fallback.
  const [printIn3D, setPrintIn3D] = useState(false);
  return <section className="hero-v2" id="top">
    <div className="hero-glow" /><div className="hero-stem" aria-hidden="true">✦</div>
    <div className="shell hero-layout">
      <motion.div className="hero-content" initial={reducedMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .75, ease: [0.22, 1, 0.36, 1] }}>
        <p className="eyebrow">TURN MOMENTS INTO ART</p><h1>CUSTOM PORTRAITS<br />FOR A LIFETIME</h1><p className="hero-lede">Handcrafted portraits and art education for a more creative world.</p>
        <div className="hero-actions"><a className="button button-dark" href={whatsappUrl(whatsappMessages.portraitOrder())} target="_blank" rel="noopener noreferrer">Order a Portrait <span>→</span></a><a className="button button-outline" href="#classes">Explore Classes <span>→</span></a></div>
        <div className="hero-stats"><div><b>500+</b><span>Portraits</span></div><div><b>1K+</b><span>Happy Clients</span></div><div><b>4.8<i>★</i></b><span>Rating</span></div></div>
      </motion.div>
      <div className="hero-art" aria-label="A floating framed portrait, subtly lit in 3D"><HeroPortraitScene portraitSrc={PORTRAIT_SRC} onPortraitReady={() => setPrintIn3D(true)} /><motion.figure className="hero-portrait-image" style={{ pointerEvents: printIn3D ? "none" : undefined }} initial={reducedMotion ? false : { opacity: 0, rotate: -8, y: 20 }} animate={{ opacity: printIn3D ? 0 : 1, rotate: -4.5, y: 0 }} transition={printIn3D ? { duration: .4 } : { duration: 1, delay: .15, ease: [0.22, 1, 0.36, 1] }}><Image src={PORTRAIT_SRC} alt="A hand-drawn style portrait of a smiling woman" width={1100} height={1400} sizes="(max-width: 600px) 45vw, 30vw" priority /><figcaption>More than art.<br />It&apos;s a feeling.</figcaption></motion.figure><span className="artbar-tag" style={{ opacity: printIn3D ? 0 : 1, transition: "opacity .4s" }}>ART BAR</span></div>
    </div>
  </section>;
}
