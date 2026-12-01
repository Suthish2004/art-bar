"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { formatPrice, type Portrait } from "../../data/portraits";

type PortraitCardProps = { portrait: Portrait; index?: number; priority?: boolean };

export function PortraitCard({ portrait, index = 0, priority = false }: PortraitCardProps) {
  const reducedMotion = useReducedMotion();
  return <motion.article className="catalogue-card" initial={reducedMotion ? false : { opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .6, delay: Math.min(index, 3) * .07 }} whileHover={reducedMotion ? undefined : { y: -8 }}>
    <Link className="catalogue-link" href={`/portraits/${portrait.slug}`} aria-label={`${portrait.title} — ${portrait.category} portrait, from ${formatPrice(portrait.basePrice)}`}>
      <div className="catalogue-media">
        <Image src={portrait.image} alt={portrait.imageAlt} width={900} height={1125} sizes="(max-width: 700px) 88vw, (max-width: 1080px) 44vw, 30vw" priority={priority} />
        {portrait.featured && <span className="featured-flag">Featured</span>}
        <span className="catalogue-medium">{portrait.medium}</span>
      </div>
      <div className="catalogue-body">
        <span className="catalogue-category">{portrait.category}</span>
        <h3>{portrait.title}</h3>
        <p className="catalogue-summary">{portrait.summary}</p>
        <div className="catalogue-foot"><span className="catalogue-price">From {formatPrice(portrait.basePrice)}</span><span className="arrow-link">View details <span aria-hidden="true">→</span></span></div>
      </div>
    </Link>
  </motion.article>;
}