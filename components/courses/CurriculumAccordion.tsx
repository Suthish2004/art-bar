"use client";

import { useState } from "react";
import type { CourseModule } from "../../data/courses";

export function CurriculumAccordion({ modules }: { modules: CourseModule[] }) {
  const [openModule, setOpenModule] = useState(0);
  return <div className="curriculum-list">{modules.map((module, index) => {
    const isOpen = openModule === index;
    return <section className={`curriculum-module${isOpen ? " is-open" : ""}`} key={module.title}>
      <button className="curriculum-toggle" type="button" aria-expanded={isOpen} aria-controls={`curriculum-module-${index}`} onClick={() => setOpenModule(isOpen ? -1 : index)}><span>MODULE {String(index + 1).padStart(2, "0")}</span><strong>{module.title}</strong><i aria-hidden="true">{isOpen ? "−" : "+"}</i></button>
      <div className="curriculum-lessons" id={`curriculum-module-${index}`} hidden={!isOpen}>{module.lessons.map((lesson, lessonIndex) => <div className="curriculum-lesson" key={lesson.title}><span>LESSON {String(lessonIndex + 1).padStart(2, "0")}</span><strong>{lesson.title}</strong>{lesson.duration && <time>{lesson.duration}</time>}</div>)}</div>
    </section>;
  })}</div>;
}
