import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StudentCourseView } from "../../../../components/student/StudentCourseView";
import { getCourse } from "../../../../data/courses";
import { getPublishedCourse } from "../../../../lib/cms/public";

type PageProps = { params: { slug: string } };

export function generateMetadata({ params }: PageProps): Metadata {
  const course = getCourse(params.slug);
  return course ? { title: `${course.title} Learning — ART BAR` } : { title: "Course not found — ART BAR" };
}

export default async function StudentCoursePage({ params }: PageProps) {
  const course = await getPublishedCourse(params.slug);
  if (!course) notFound();
  if (course.status === "Coming Soon") redirect(`/courses/${course.slug}`);
  return <StudentCourseView course={course} />;
}
