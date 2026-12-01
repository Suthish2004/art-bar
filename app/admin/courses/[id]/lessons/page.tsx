import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../lib/admin/server";
import { CurriculumManager } from "../../../../../components/admin/CurriculumManager";

export const dynamic = "force-dynamic";

export default async function AdminLessonsPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data: course } = await supabase.from("courses").select("id, title").eq("id", params.id).single();
  if (!course) notFound();
  const { data: modules } = await supabase.from("course_modules").select("id, title, order_index, course_lessons(id, slug, title, description, duration, video_url, content, published, order_index)").eq("course_id", params.id).order("order_index");
  return <section className="admin-section"><div className="admin-heading"><div><Link className="dashboard-back" href="/admin/courses">← Courses</Link><p className="eyebrow">CURRICULUM</p><h1>{course.title}</h1><p>Arrange modules and lessons. Publish only what students should see.</p></div></div><CurriculumManager courseId={params.id} initialModules={modules ?? []} /></section>;
}
