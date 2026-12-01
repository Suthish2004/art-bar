"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";
import { LogoutButton } from "./LogoutButton";

export function SettingsPanel() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setLoading(false);
    supabase.auth.getUser().then(({ data }) => { setEmail(data.user?.email ?? ""); setLoading(false); });
  }, []);
  return <section className="settings-panel">
    <div className="settings-row"><div><p className="eyebrow">ACCOUNT EMAIL</p><h2>{loading ? "Loading..." : email}</h2><p>This is the email used to sign in to your ART BAR account.</p></div></div>
    <div className="settings-row settings-danger"><div><p className="eyebrow">SESSION</p><h2>Leave ART BAR</h2><p>Sign out on this device. Your profile stays safely stored with your account.</p></div><LogoutButton /></div>
  </section>;
}
