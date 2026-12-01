"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Reveal } from "../ui/Reveal";

type Course = { title: string; type: string; src: string };
const courses: Course[] = [
  { title: "Pencil Portrait Masterclass", type: "FOUNDATION SERIES", src: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=760&q=85" },
  { title: "Still Life Drawing", type: "STUDIO SERIES", src: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=760&q=85" },
  { title: "Color Portraits", type: "COLOUR SERIES", src: "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=760&q=85" }
];

export function CoursePreview() {
  const reducedMotion = useReducedMotion();
  return <section id="courses" className="courses section-space"><div className="shell"><Reveal><div className="section-top"><div><p className="eyebrow">LEARN WITH US</p><h2>ONLINE DRAWING CLASSES</h2></div><a className="arrow-link" href="#classes">All classes <span>→</span></a></div></Reveal><div className="course-grid">{courses.map((course, index) => <motion.article key={course.title} className="course-card" initial={reducedMotion ? false : { opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .65, delay: index * .09 }} whileHover={reducedMotion ? undefined : { y: -7 }}><div className="course-image"><Image src={course.src} alt="Drawing class artwork" width={760} height={570} sizes="(max-width: 600px) 90vw, 30vw" /></div><div className="course-copy"><p>{course.type}</p><h3>{course.title}</h3><a className="arrow-link" href="#classes">View Course <span>→</span></a></div></motion.article>)}</div></div></section>;
}
