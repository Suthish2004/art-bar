"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  async function logout() { const supabase = getSupabaseBrowserClient(); if (supabase) await supabase.auth.signOut(); router.replace("/login"); }
  return <div className="admin-app"><header className="admin-header"><Link className="admin-brand" href="/admin">ART BAR <span>STUDIO CMS</span></Link><nav aria-label="Admin navigation"><Link href="/admin">Overview</Link><Link href="/admin/portraits">Portraits</Link><Link href="/admin/courses">Courses</Link></nav><button type="button" onClick={logout}>Log out</button></header><main className="admin-main">{children}</main></div>;
}
