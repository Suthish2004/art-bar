"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";
import { LogoutButton } from "./LogoutButton";

type Profile = { full_name: string | null };

export function DashboardHome() {
  const [name, setName] = useState("there");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return setLoading(false);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return setLoading(false);
      const { data } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle<Profile>();
      const profileName = data?.full_name?.trim() || user.user_metadata.full_name || user.email?.split("@")[0] || "there";
      setName(profileName);
      setLoading(false);
    }
    load();
  }, []);

  return <section className="dashboard-shell shell">
    <div className="dashboard-heading"><div><p className="eyebrow">YOUR ART BAR ACCOUNT</p><h1>Welcome back,<br /><em>{loading ? "..." : name}</em></h1></div><LogoutButton /></div>
    <div className="account-overview"><p className="eyebrow">ACCOUNT OVERVIEW</p><h2>Your ART BAR account</h2><p className="dashboard-copy">A quiet place to keep your details ready for future ART BAR services.</p><div className="dashboard-actions"><Link className="dashboard-action" href="/dashboard/profile"><span>01</span><strong>Profile</strong><small>Manage your details</small><b aria-hidden="true">→</b></Link><Link className="dashboard-action" href="/dashboard/settings"><span>02</span><strong>Settings</strong><small>Account preferences</small><b aria-hidden="true">→</b></Link></div></div>
    <div className="dashboard-empty"><p className="eyebrow">YOUR ART BAR SPACE</p><h2>Nothing here yet.</h2><p>Your account is ready for future ART BAR services. Portrait enquiries remain available through WhatsApp without an account.</p><Link className="arrow-link" href="/portraits">Explore portraits <span aria-hidden="true">→</span></Link></div>
  </section>;
}
