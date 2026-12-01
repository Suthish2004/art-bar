"use client";

import Link from "next/link";
import { useCourseProgress } from "../../lib/student/progress";
import { getCourseLessons, type Course } from "../../data/courses";
import { ProgressBar } from "./ProgressBar";

export function StudentCourseView({ course }: { course: Course }) {
  const lessons = getCourseLessons(course);
  const { completed, loading } = useCourseProgress(course.slug);
  const currentLesson = lessons.find((lesson) => !completed.includes(lesson.slug)) ?? lessons[lessons.length - 1];
  return <section className="student-course-shell shell">
    <Link className="dashboard-back" href="/student">← Student dashboard</Link>
    <div className="student-course-heading"><div><p className="eyebrow">NOW LEARNING · {course.category}</p><h1>{course.title}</h1><p>{course.description}</p></div><div className="student-course-stat"><span>LESSONS</span><strong>{lessons.length}</strong></div></div>
    <div className="student-course-progress"><ProgressBar completed={completed.length} total={lessons.length} />{currentLesson && <Link className="button button-dark" href={`/student/courses/${course.slug}/lessons/${currentLesson.slug}`}>{loading ? "Loading progress..." : "Continue Learning"} <span aria-hidden="true">→</span></Link>}</div>
    <div className="student-curriculum"><p className="eyebrow">THE PATH THROUGH</p><h2>Curriculum</h2>{course.curriculum.map((module, moduleIndex) => <section className="student-module" key={module.title}><div className="student-module-heading"><span>MODULE {String(moduleIndex + 1).padStart(2, "0")}</span><h3>{module.title}</h3></div><div className="student-lesson-list">{module.lessons.map((lesson) => { const item = lessons.find((entry) => entry.title === lesson.title); const isComplete = Boolean(item && completed.includes(item.slug)); return <Link className={`student-lesson${isComplete ? " is-complete" : ""}`} href={`/student/courses/${course.slug}/lessons/${item?.slug}`} key={lesson.title}><span className="student-lesson-indicator" aria-label={isComplete ? "Completed" : "Not completed"}>{isComplete ? "✓" : "○"}</span><strong>{lesson.title}</strong>{lesson.duration && <time>{lesson.duration}</time>}</Link>; })}</div></section>)}</div>
  </section>;
}
