"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "../layout/Header";
import { Footer } from "../layout/Footer";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

export function ProtectedDashboard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [checking, setChecking] = useState(true);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setConfigured(false);
      setChecking(false);
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    });
    return () => listener.subscription.unsubscribe();
  }, [pathname, router]);

  if (checking) return <main className="dashboard-loading" role="status">Checking your account...</main>;
  if (!configured) return <main className="dashboard-loading" role="alert">Account access is not configured yet. Please contact ART BAR.</main>;
  return <><Header variant="page" current="dashboard" /><main className="dashboard-page">{children}</main><Footer /></>;
}
