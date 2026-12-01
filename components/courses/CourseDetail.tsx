import Image from "next/image";
import Link from "next/link";
import type { Course } from "../../data/courses";
import { CourseCTA } from "./CourseCTA";
import { CurriculumAccordion } from "./CurriculumAccordion";

export function CourseDetail({ course }: { course: Course }) {
  return <>
    <section className="course-detail-hero shell"><div className="course-detail-copy"><Link className="dashboard-back" href="/courses">← All courses</Link><p className="eyebrow">{course.category}</p><h1>{course.title}</h1><p className="course-detail-description">{course.description}</p><div className="course-detail-meta"><span><b>Level</b>{course.level}</span>{course.duration && <span><b>Duration</b>{course.duration}</span>}<span><b>Lessons</b>{course.lessonCount}</span><span><b>Instructor</b>{course.instructor}</span></div><CourseCTA slug={course.slug} status={course.status} title={course.title} category={course.category} /></div><figure className="course-detail-image"><Image src={course.thumbnail} alt={course.thumbnailAlt} width={1000} height={750} priority sizes="(max-width: 900px) 92vw, 48vw" /><figcaption>ART BAR ONLINE ACADEMY</figcaption></figure></section>
    <section className="course-detail-body shell"><div className="course-learn"><p className="eyebrow">THE WORK AHEAD</p><h2>What you&apos;ll learn</h2><div className="learning-grid">{course.whatYouWillLearn.map((item, index) => <div className="learning-item" key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></div>)}</div></div><div className="course-curriculum"><p className="eyebrow">A GENTLE SEQUENCE</p><h2>Curriculum</h2><CurriculumAccordion modules={course.curriculum} /></div><div className="course-requirements"><p className="eyebrow">COME AS YOU ARE</p><h2>Requirements</h2><ul>{course.requirements.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="course-instructor"><div><p className="eyebrow">YOUR GUIDE</p><h2>{course.instructor}</h2></div><p>{course.instructorBio}</p></div></section>
  </>;
}
