import { Reveal } from "../ui/Reveal";

const steps = [
  { title: "Share your photographs", copy: "Send two or three images and tell us what you want the portrait to hold on to." },
  { title: "We plan and sketch", copy: "We agree a composition together and draw a small study before committing to the final sheet." },
  { title: "You review the proof", copy: "A digital proof arrives for approval. Small changes are welcome at this stage." },
  { title: "Hand-finished and delivered", copy: "The drawing is finished, signed and packed in a rigid tube, insured to your door." }
];

export function PortraitProcess() {
  return <section className="process-band" aria-labelledby="process-heading"><div className="shell">
    <Reveal><div className="section-top"><div><p className="eyebrow">HOW IT WORKS</p><h2 id="process-heading">FROM PHOTO<br />TO PORTRAIT</h2></div><p className="section-note">Four considered steps, no rush, no guesswork.</p></div></Reveal>
    <div className="process-grid">{steps.map((step, index) => <Reveal key={step.title} delay={index * .06}><article className="process-step"><span>STEP 0{index + 1}</span><h3>{step.title}</h3><p>{step.copy}</p></article></Reveal>)}</div>
  </div></section>;
}