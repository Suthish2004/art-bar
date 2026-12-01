"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  calculatePortraitPrice,
  estimateDelivery,
  formatPrice,
  peopleOptions,
  portraitFinishes,
  portraitSizes,
  type Portrait
} from "../../data/portraits";

type PortraitDetailProps = { portrait: Portrait };

export function PortraitDetail({ portrait }: PortraitDetailProps) {
  const reducedMotion = useReducedMotion();
  const gallery = useMemo(() => [{ src: portrait.image, alt: portrait.imageAlt }, ...portrait.gallery], [portrait]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sizeId, setSizeId] = useState(portraitSizes[1].id);
  const [finishId, setFinishId] = useState(portraitFinishes[0].id);
  const [people, setPeople] = useState(1);

  const price = useMemo(() => calculatePortraitPrice({ basePrice: portrait.basePrice, sizeId, finishId, people }), [portrait.basePrice, sizeId, finishId, people]);
  const delivery = useMemo(() => estimateDelivery(portrait, finishId), [portrait, finishId]);
  const activeFinish = portraitFinishes.find((finish) => finish.id === finishId) ?? portraitFinishes[0];
  const activeSize = portraitSizes.find((size) => size.id === sizeId) ?? portraitSizes[1];
  const averageRating = useMemo(() => portrait.reviews.reduce((total, review) => total + review.rating, 0) / portrait.reviews.length, [portrait.reviews]);
  const activeImage = gallery[activeIndex];

  function step(direction: 1 | -1) {
    setActiveIndex((current) => (current + direction + gallery.length) % gallery.length);
  }

  return <section className="detail-layout shell">
    <div className="detail-gallery">
      <figure className="detail-stage" role="group" aria-label={`${portrait.title} gallery — use the arrow keys to move between images`} tabIndex={0} onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
        if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
      }}>
        <motion.div key={activeImage.src} initial={reducedMotion ? false : { opacity: .4 }} animate={{ opacity: 1 }} transition={{ duration: .45 }}>
          <Image src={activeImage.src} alt={activeImage.alt} width={900} height={1125} sizes="(max-width: 960px) 90vw, 45vw" priority />
        </motion.div>
        <figcaption>{activeImage.alt}</figcaption>
      </figure>
      <div className="gallery-controls">
        <div className="gallery-nav">
          <button type="button" onClick={() => step(-1)} aria-label="Previous image">←</button>
          <button type="button" onClick={() => step(1)} aria-label="Next image">→</button>
        </div>
        <p className="gallery-index" aria-live="polite">Image {activeIndex + 1} of {gallery.length}</p>
      </div>
      <div className="gallery-thumbs">
        {gallery.map((image, index) => <button type="button" key={image.src} aria-current={index === activeIndex} aria-label={`Show image ${index + 1}: ${image.alt}`} onClick={() => setActiveIndex(index)}>
          <Image src={image.src} alt="" width={240} height={240} sizes="120px" />
        </button>)}
      </div>
    </div>
    <div className="detail-panel">
      <p className="eyebrow">{portrait.category} PORTRAIT · {portrait.medium}</p>
      <h1 className="detail-title">{portrait.title}</h1>
      <p className="detail-rating"><span className="stars" aria-hidden="true">{"★".repeat(Math.round(averageRating))}</span>{averageRating.toFixed(1)} / 5<span className="visually-hidden">Rated {averageRating.toFixed(1)} out of 5 from {portrait.reviews.length} studio reviews</span> · {portrait.reviews.length} studio reviews</p>
      <p className="detail-lead">{portrait.description}</p>

      <fieldset className="option-fieldset">
        <legend>SIZE</legend>
        <div className="option-grid">
          {portraitSizes.map((size) => <label className="option-chip" key={size.id}>
            <input type="radio" name="portrait-size" value={size.id} checked={sizeId === size.id} onChange={() => setSizeId(size.id)} />
            <span><b>{size.label}</b><i>{size.dimensions}</i></span>
          </label>)}
        </div>
        <p className="option-note">{activeSize.note} · scales the price by ×{activeSize.multiplier}</p>
      </fieldset>

      <fieldset className="option-fieldset">
        <legend>FINISH</legend>
        <div className="option-grid two">
          {portraitFinishes.map((finish) => <label className="option-chip" key={finish.id}>
            <input type="radio" name="portrait-finish" value={finish.id} checked={finishId === finish.id} onChange={() => setFinishId(finish.id)} />
            <span><b>{finish.label}</b><i>{finish.priceAdd > 0 ? `+${formatPrice(finish.priceAdd)}` : "Included"}</i></span>
          </label>)}
        </div>
        <p className="option-note">{activeFinish.description}{activeFinish.extraDays > 0 ? ` Allow about ${activeFinish.extraDays} extra days in the studio.` : " Drawn within our standard schedule."}</p>
      </fieldset>

      <fieldset className="option-fieldset">
        <legend>NUMBER OF PEOPLE</legend>
        <div className="option-grid">
          {peopleOptions.map((option) => <label className="option-chip" key={option.value}>
            <input type="radio" name="portrait-people" value={option.value} checked={people === option.value} onChange={() => setPeople(option.value)} />
            <span><b>{option.label}</b><i>{option.extra > 0 ? `+${formatPrice(option.extra)}` : "Included"}</i></span>
          </label>)}
        </div>
      </fieldset>

      <div className="price-card">
        <div className="price-head"><span>YOUR TOTAL</span><strong>{formatPrice(price.total)}</strong></div>
        <dl className="price-breakdown">
          <div><dt>Base commission — {portrait.category}</dt><dd>{formatPrice(price.base)}</dd></div>
          <div><dt>Finish — {price.finishLabel}</dt><dd>{price.finishAdd > 0 ? `+${formatPrice(price.finishAdd)}` : "Included"}</dd></div>
          <div><dt>Size — {price.sizeLabel} ({activeSize.dimensions})</dt><dd>×{price.sizeMultiplier}</dd></div>
          <div><dt>{price.people === 1 ? "One person" : `${price.people} people`}</dt><dd>{price.peopleAdd > 0 ? `+${formatPrice(price.peopleAdd)}` : "Included"}</dd></div>
        </dl>
        <p className="price-note">Prices are in INR and include taxes. Framing can be added later — we will quote it with your proof.</p>
      </div>

      <div className="delivery-card">
        <p className="eyebrow">ESTIMATED DELIVERY</p>
        <p className="delivery-days">{delivery.min}–{delivery.max} days from photo approval</p>
        <p>Hand-drawn to order in {delivery.finishLabel}. Every commission includes a digital proof, a signed care card and insured shipping across India.</p>
      </div>

      <div className="detail-actions">
        <Link className="button button-dark" href={{ pathname: `/portraits/${portrait.slug}/order`, query: { size: sizeId, finish: finishId, people: String(people) } }}>Order This Portrait <span aria-hidden="true">→</span></Link>
        <Link className="button button-outline" href="/portraits">Browse More Portraits <span aria-hidden="true">→</span></Link>
      </div>

      <ul className="reassure-list">
        <li>A digital proof is shared with you before the final drawing begins.</li>
        <li>Archival, acid-free cotton paper with lightfast graphite and ink.</li>
        <li>Rolled in a rigid art tube and insured in transit.</li>
      </ul>
    </div>
  </section>;
}