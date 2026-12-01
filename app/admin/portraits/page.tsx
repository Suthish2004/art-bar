import Link from "next/link";
import { requireAdmin } from "../../../lib/admin/server";
import { AdminList } from "../../../components/admin/AdminList";

export const dynamic = "force-dynamic";

export default async function AdminPortraitsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("portraits").select("id, title, slug, published").order("created_at", { ascending: false });
  return <section className="admin-section"><div className="admin-heading"><div><p className="eyebrow">PORTRAIT COLLECTION</p><h1>Portraits</h1><p>Draft, publish and refine the commissions shown to collectors.</p></div><Link className="button button-dark" href="/admin/portraits/new">New portrait</Link></div><AdminList resource="portrait" initialItems={data ?? []} /></section>;
}
