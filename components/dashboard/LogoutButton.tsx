"use client";

import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

export function LogoutButton({ className = "button button-outline" }: { className?: string }) {
  const router = useRouter();
  async function logout() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.replace("/");
    router.refresh();
  }
  return <button className={className} type="button" onClick={logout}>Log Out</button>;
}
