import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../lib/admin/server";
import { AdminResourceForm } from "../../../../../components/admin/AdminResourceForm";

export const dynamic = "force-dynamic";

export default async function EditCoursePage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("courses").select("*").eq("id", params.id).single();
  if (!data) notFound();
  const initial = { ...data, what_you_will_learn: Array.isArray(data.what_you_will_learn) ? data.what_you_will_learn.join("\n") : "", requirements: Array.isArray(data.requirements) ? data.requirements.join("\n") : "" };
  return <section className="admin-section"><div className="admin-heading"><div><p className="eyebrow">ONLINE ACADEMY</p><h1>Edit course</h1></div></div><AdminResourceForm resource="course" id={params.id} initial={initial} /></section>;
}
