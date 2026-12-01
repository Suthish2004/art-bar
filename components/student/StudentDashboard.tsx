"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../../lib/supabase/client";

export function StudentDashboard() {
  const [name, setName] = useState("there");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return setLoading(false);
    supabase.auth.getUser().then(({ data }) => { setName(data.user?.user_metadata.full_name || data.user?.email?.split("@")[0] || "there"); setLoading(false); });
  }, []);
  return <section className="student-shell shell">
    <div className="student-heading"><div><p className="eyebrow">YOUR LEARNING SPACE</p><h1>Welcome back,<br /><em>{loading ? "..." : name}</em></h1></div><Link className="button button-outline" href="/courses">Explore Courses <span aria-hidden="true">→</span></Link></div>
    <div className="student-empty"><p className="eyebrow">MY COURSES</p><h2>No courses yet</h2><p>Your learning space is ready. When a course is made available to your account, your progress and next lesson will appear here.</p><Link className="button button-dark" href="/courses">Explore Courses <span aria-hidden="true">→</span></Link></div>
  </section>;
}
