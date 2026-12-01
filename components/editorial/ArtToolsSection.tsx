"use client";

import dynamic from "next/dynamic";
import { Reveal } from "../ui/Reveal";

const ArtToolsScene = dynamic(() => import("../three/ArtToolsScene"), { ssr: false });

export function ArtToolsSection() {
  return <section className="art-tools" id="classes"><div className="shell art-tools-inner"><Reveal><div className="tools-copy"><p className="eyebrow">THE ART BAR ACADEMY</p><h2>LEARN<br />DRAW<br />CREATE</h2><p>Online classes for every art lover. Find the confidence to make something beautiful, one considered line at a time.</p><a className="button button-light" href="#courses">Explore Classes <span>→</span></a></div></Reveal><div className="tools-scene" aria-label="Floating pencil, brush and charcoal tools in 3D"><ArtToolsScene /><div className="tool-note pencil-note">Pencil<br />studies</div><div className="tool-note brush-note">Make your<br />mark</div></div></div></section>;
}
