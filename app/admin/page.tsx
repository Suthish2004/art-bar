import Link from "next/link";
import { requireAdmin } from "../../lib/admin/server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { supabase } = await requireAdmin();
  const [{ count: portraits }, { count: publishedPortraits }, { count: courses }, { count: publishedCourses }] = await Promise.all([
    supabase.from("portraits").select("id", { count: "exact", head: true }),
    supabase.from("portraits").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("courses").select("id", { count: "exact", head: true }),
    supabase.from("courses").select("id", { count: "exact", head: true }).eq("published", true)
  ]);
  const cards = [["Total Portraits", portraits], ["Published Portraits", publishedPortraits], ["Total Courses", courses], ["Published Courses", publishedCourses]];
  return <section className="admin-section"><div className="admin-heading"><div><p className="eyebrow">ART BAR STUDIO</p><h1>Content overview</h1><p>Keep the public collection and academy quietly in order.</p></div></div><div className="admin-stats">{cards.map(([label, value]) => <div className="admin-stat" key={String(label)}><span>{label}</span><strong>{value ?? 0}</strong></div>)}</div><div className="admin-quick-links"><Link href="/admin/portraits"><span>01</span><strong>Manage portraits</strong><b>→</b></Link><Link href="/admin/courses"><span>02</span><strong>Manage courses</strong><b>→</b></Link></div></section>;
}
