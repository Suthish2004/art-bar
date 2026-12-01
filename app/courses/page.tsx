import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../../components/layout/Header";
import { Footer } from "../../components/layout/Footer";
import { CourseCatalogue } from "../../components/courses/CourseCatalogue";
import { getPublishedCourses } from "../../lib/cms/public";

export const metadata: Metadata = {
  title: "Online Drawing Academy — ART BAR",
  description: "Learn to draw with feeling through ART BAR's thoughtful online drawing academy.",
  alternates: { canonical: "/courses" }
};

export default async function CoursesPage() {
  const courses = await getPublishedCourses();
  return <><Header variant="page" current="courses" /><main className="page-main academy-page">
    <section className="academy-hero"><div className="shell academy-hero-layout"><div><p className="eyebrow">THE ART BAR ACADEMY</p><h1>Learn to draw.<br /><em>Create with feeling.</em></h1><p>Online drawing classes for patient looking, expressive marks and the quiet confidence that comes from making something with your own hands.</p><Link className="button button-dark" href="#academy-catalogue">Explore courses <span aria-hidden="true">↓</span></Link></div><div className="academy-hero-note" aria-hidden="true"><span>LOOK</span><strong>MAKE</strong><i>repeat</i></div></div></section>
    <div id="academy-catalogue"><CourseCatalogue courses={courses} /></div>
  </main><Footer /></>;
}
