import type { CourseStatus } from "../../data/courses";
import { whatsappMessages, whatsappUrl } from "../../lib/whatsapp";

/**
 * Course call-to-action. Enrolment is handled by the ART BAR team on WhatsApp, so
 * "Start Learning" opens a chat prefilled with the course name, level and link.
 */
export function CourseCTA({ slug, status, title, category }: { slug: string; status: CourseStatus; title: string; category: string }) {
  if (status === "Coming Soon") return <div className="course-cta-block"><span className="course-status course-status-soon">Coming Soon</span><p>This class is being made with care. Check back soon for its opening date.</p><a className="button button-outline" href={whatsappUrl(whatsappMessages.courseNotify({ title, slug }))} target="_blank" rel="noopener noreferrer">Notify me on WhatsApp <span aria-hidden="true">↗</span></a></div>;

  return <div className="course-cta-block"><a className="button button-dark" href={whatsappUrl(whatsappMessages.course({ title, category, slug }))} target="_blank" rel="noopener noreferrer">Start Learning <span aria-hidden="true">→</span></a></div>;
}
