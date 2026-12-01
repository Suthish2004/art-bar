"use client";

import { useMemo, useState } from "react";
import { courseCategories, type Course, type CourseCategory } from "../../data/courses";
import { CourseCard } from "./CourseCard";

export function CourseCatalogue({ courses }: { courses: Course[] }) {
  const [category, setCategory] = useState<CourseCategory | "All">("All");
  const [query, setQuery] = useState("");
  const filteredCourses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory = category === "All" || course.category === category;
      const searchable = [course.title, course.shortDescription, course.description, course.category, course.level, course.instructor].join(" ").toLowerCase();
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, query, courses]);

  function resetFilters() {
    setCategory("All");
    setQuery("");
  }

  return <section className="academy-catalogue shell">
    <div className="academy-toolbar">
      <div className="academy-search"><label htmlFor="course-search">Search courses</label><input id="course-search" type="search" placeholder="Search by title, skill or instructor" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="academy-categories" aria-label="Course categories"><button type="button" className={category === "All" ? "active" : ""} aria-pressed={category === "All"} onClick={() => setCategory("All")}>All courses</button>{courseCategories.map((item) => <button type="button" className={category === item ? "active" : ""} aria-pressed={category === item} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div>
    </div>
    <div className="academy-results-heading"><p className="eyebrow">THE ACADEMY</p><p aria-live="polite">{filteredCourses.length} {filteredCourses.length === 1 ? "course" : "courses"}</p></div>
    {filteredCourses.length > 0 ? <div className="academy-grid">{filteredCourses.map((course) => <CourseCard key={course.id} course={course} />)}</div> : <div className="academy-empty" role="status"><p className="eyebrow">A QUIET PAUSE</p><h2>No courses found</h2><p>Try another search or return to the full academy catalogue.</p><button className="button button-dark" type="button" onClick={resetFilters}>Reset filters</button></div>}
  </section>;
}
