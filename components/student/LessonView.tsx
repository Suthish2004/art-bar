"use client";

import Link from "next/link";
import { useCourseProgress } from "../../lib/student/progress";
import { getCourseLesson, getCourseLessons, type Course } from "../../data/courses";

export function LessonView({ course, lessonSlug }: { course: Course; lessonSlug: string }) {
  const lesson = getCourseLesson(course, lessonSlug);
  const lessons = getCourseLessons(course);
  const index = lessons.findIndex((item) => item.slug === lessonSlug);
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const next = index < lessons.length - 1 ? lessons[index + 1] : undefined;
  const { completed, loading, markComplete } = useCourseProgress(course.slug);
  if (!lesson) return null;
  const isComplete = completed.includes(lesson.slug);
  return <article className="lesson-shell shell">
    <Link className="dashboard-back" href={`/student/courses/${course.slug}`}>← Back to course</Link>
    <div className="lesson-kicker"><span>{course.title}</span><b>/</b><span>{lesson.moduleTitle}</span></div>
    <h1>{lesson.title}</h1>
    <p className="lesson-description">{lesson.description}</p>
    <div className="lesson-video" role="img" aria-label="Video lesson placeholder"><div><span aria-hidden="true">▶</span><p>VIDEO LESSON</p><small>A lesson player will be added when ART BAR video content is ready.</small></div></div>
    <div className="lesson-content"><p className="eyebrow">TODAY&apos;S PRACTICE</p><p>{lesson.content}</p></div>
    <div className="lesson-actions"><button className={`button ${isComplete ? "button-outline" : "button-dark"}`} type="button" disabled={loading || isComplete} onClick={() => markComplete(lesson.slug)}>{isComplete ? "✓ Completed" : "Mark as Complete"}</button><span>{lesson.duration ? `${lesson.duration} · ` : ""}Lesson {index + 1} of {lessons.length}</span></div>
    <nav className="lesson-navigation" aria-label="Lesson navigation"><div>{previous && <Link href={`/student/courses/${course.slug}/lessons/${previous.slug}`}><span>Previous lesson</span><strong>← {previous.title}</strong></Link>}</div><div>{next && <Link href={`/student/courses/${course.slug}/lessons/${next.slug}`}><span>Next lesson</span><strong>{next.title} →</strong></Link>}</div></nav>
  </article>;
}
