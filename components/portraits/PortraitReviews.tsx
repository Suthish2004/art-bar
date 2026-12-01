import { Reveal } from "../ui/Reveal";
import type { Portrait } from "../../data/portraits";

export function PortraitReviews({ portrait }: { portrait: Portrait }) {
  const total = portrait.reviews.reduce((sum, review) => sum + review.rating, 0);
  const average = (total / portrait.reviews.length).toFixed(1);
  return <section className="reviews-band" aria-labelledby="reviews-heading"><div className="shell">
    <Reveal><div className="section-top"><div><p className="eyebrow">REVIEWS</p><h2 id="reviews-heading">WHAT COLLECTORS<br />SAY</h2></div><p className="section-note">{average} / 5 average from {portrait.reviews.length} studio reviews.</p></div></Reveal>
    <div className="review-grid">{portrait.reviews.map((review, index) => <Reveal key={review.name} delay={index * .06}><article className="review-card">
      <p className="stars" aria-hidden="true">{"★".repeat(Math.round(review.rating))}</p>
      <span className="visually-hidden">Rated {review.rating} out of 5</span>
      <blockquote>“{review.quote}”</blockquote>
      <p className="review-author">{review.name} · {review.location}</p>
    </article></Reveal>)}</div>
  </div></section>;
}