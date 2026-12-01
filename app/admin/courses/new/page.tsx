import { AdminResourceForm } from "../../../../components/admin/AdminResourceForm";

export default function NewCoursePage() {
  return <section className="admin-section"><div className="admin-heading"><div><p className="eyebrow">ONLINE ACADEMY</p><h1>New course</h1></div></div><AdminResourceForm resource="course" /></section>;
}
