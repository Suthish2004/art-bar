import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "../supabase/server";

export async function requireAdmin() {
  const supabase = getSupabaseServerClient();
  if (!supabase) redirect("/login?next=/admin");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle<{ role: string }>();
  if (profile?.role !== "admin") redirect("/dashboard");
  return { supabase, user };
}

export async function getAdminApiClient() {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle<{ role: string }>();
  return profile?.role === "admin" ? supabase : null;
}

export function adminError(message = "We could not complete that admin action.") {
  return Response.json({ error: message }, { status: 400 });
}
