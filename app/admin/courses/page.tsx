import Link from "next/link";
import { requireAdmin } from "../../../lib/admin/server";
import { AdminList } from "../../../components/admin/AdminList";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("courses").select("id, title, slug, published").order("created_at", { ascending: false });
  return <section className="admin-section"><div className="admin-heading"><div><p className="eyebrow">ONLINE ACADEMY</p><h1>Courses</h1><p>Shape the academy catalogue and keep lessons ready for students.</p></div><Link className="button button-dark" href="/admin/courses/new">New course</Link></div><AdminList resource="course" initialItems={data ?? []} /></section>;
}
