import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LessonView } from "../../../../../../components/student/LessonView";
import { getCourse, getCourseLesson } from "../../../../../../data/courses";
import { getPublishedCourse } from "../../../../../../lib/cms/public";

type PageProps = { params: { slug: string; lessonSlug: string } };

export function generateMetadata({ params }: PageProps): Metadata {
  const course = getCourse(params.slug);
  const lesson = course && getCourseLesson(course, params.lessonSlug);
  return lesson ? { title: `${lesson.title} — ${course.title} — ART BAR` } : { title: "Lesson not found — ART BAR" };
}

export default async function StudentLessonPage({ params }: PageProps) {
  const course = await getPublishedCourse(params.slug);
  if (!course) notFound();
  if (course.status === "Coming Soon") redirect(`/courses/${course.slug}`);
  if (!getCourseLesson(course, params.lessonSlug)) notFound();
  return <LessonView course={course} lessonSlug={params.lessonSlug} />;
}
