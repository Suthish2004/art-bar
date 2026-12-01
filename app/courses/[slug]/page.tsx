import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "../../../components/layout/Header";
import { Footer } from "../../../components/layout/Footer";
import { CourseDetail } from "../../../components/courses/CourseDetail";
import { courses } from "../../../data/courses";
import { getPublishedCourse } from "../../../lib/cms/public";

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }));
}

type PageProps = { params: { slug: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const course = await getPublishedCourse(params.slug);
  return course ? { title: `${course.title} — ART BAR Academy`, description: course.shortDescription } : { title: "Course not found — ART BAR" };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const course = await getPublishedCourse(params.slug);
  if (!course) notFound();
  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    image: course.thumbnail,
    courseCode: course.slug,
    educationalLevel: course.level,
    timeRequired: course.duration,
    provider: { "@type": "Organization", name: "ART BAR" }
  };
  return <><Header variant="page" current="courses" /><main className="page-main academy-page"><CourseDetail course={course} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseSchema) }} /></main><Footer /></>;
}
