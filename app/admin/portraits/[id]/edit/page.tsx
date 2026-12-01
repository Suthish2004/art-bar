import { notFound } from "next/navigation";
import { requireAdmin } from "../../../../../lib/admin/server";
import { AdminResourceForm } from "../../../../../components/admin/AdminResourceForm";

export const dynamic = "force-dynamic";

export default async function EditPortraitPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("portraits").select("*").eq("id", params.id).single();
  if (!data) notFound();
  return <section className="admin-section"><div className="admin-heading"><div><p className="eyebrow">PORTRAIT COLLECTION</p><h1>Edit portrait</h1></div></div><AdminResourceForm resource="portrait" id={params.id} initial={data} /></section>;
}
