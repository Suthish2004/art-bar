import Link from "next/link";
import { Header } from "../../../components/layout/Header";
import { Footer } from "../../../components/layout/Footer";

export default function CourseNotFound() {
  return <><Header variant="page" current="courses" /><main className="page-main"><div className="shell"><div className="empty-state not-found-block"><p className="eyebrow">404 — NOT IN THE ACADEMY</p><h1 className="not-found-title">THIS COURSE HAS MOVED</h1><p>The course you were looking for is not listed here. The academy catalogue is only a click away.</p><Link className="button button-dark" href="/courses">Back to the academy <span aria-hidden="true">→</span></Link></div></div></main><Footer /></>;
}
