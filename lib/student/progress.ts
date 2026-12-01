"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../supabase/client";

const localKey = (courseSlug: string, userId?: string) => `artbar-progress:${userId ?? "local"}:${courseSlug}`;

export function useCourseProgress(courseSlug: string) {
  const [completed, setCompleted] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        const stored = window.localStorage.getItem(localKey(courseSlug));
        if (active) { setCompleted(stored ? JSON.parse(stored) : []); setLoading(false); }
        return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (active) setLoading(false); return; }
      const { data } = await supabase.from("student_lesson_progress").select("lesson_slug").eq("user_id", user.id).eq("course_slug", courseSlug);
      if (active) { setCompleted((data ?? []).map((row) => row.lesson_slug)); setLoading(false); }
    }
    load();
    return () => { active = false; };
  }, [courseSlug]);

  async function markComplete(lessonSlug: string) {
    if (completed.includes(lessonSlug)) return;
    const next = [...completed, lessonSlug];
    setCompleted(next);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      window.localStorage.setItem(localKey(courseSlug), JSON.stringify(next));
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("student_lesson_progress").upsert({ user_id: user.id, course_slug: courseSlug, lesson_slug: lessonSlug, completed: true }, { onConflict: "user_id,course_slug,lesson_slug" });
    if (error) setCompleted(completed);
  }

  return { completed, loading, markComplete };
}
