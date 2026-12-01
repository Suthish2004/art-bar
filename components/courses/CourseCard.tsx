import Image from "next/image";
import Link from "next/link";
import type { Course } from "../../data/courses";

export function CourseCard({ course }: { course: Course }) {
  return <article className="academy-card">
    <Link className="academy-card-link" href={`/courses/${course.slug}`}>
      <div className="academy-card-media"><Image src={course.thumbnail} alt={course.thumbnailAlt} width={1000} height={750} sizes="(max-width: 700px) 92vw, (max-width: 1050px) 45vw, 30vw" /><span className={`course-status course-status-${course.status === "Available" ? "available" : "soon"}`}>{course.status}</span></div>
      <div className="academy-card-copy"><p className="eyebrow">{course.category}</p><h2>{course.title}</h2><p>{course.shortDescription}</p><div className="academy-card-meta"><span>{course.level}</span>{course.duration && <span>{course.duration}</span>}<span>{course.lessonCount} lessons</span></div><span className="arrow-link">View course <span aria-hidden="true">→</span></span></div>
    </Link>
  </article>;
}
