import { getAdminApiClient } from "../../../../../lib/admin/server";

function text(value: unknown, max = 10000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function array(value: unknown) { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean) : []; }
function bodyToCourse(body: Record<string, unknown>) {
  return { slug: text(body.slug, 120).toLowerCase(), title: text(body.title, 160), short_description: text(body.short_description, 1000), description: text(body.description), thumbnail: text(body.thumbnail, 1000), thumbnail_alt: text(body.thumbnail_alt, 300), category: text(body.category, 80), level: text(body.level, 30), duration: text(body.duration, 80), instructor: text(body.instructor, 120), instructor_bio: text(body.instructor_bio), what_you_will_learn: array(body.what_you_will_learn), requirements: array(body.requirements), status: body.status === "Coming Soon" ? "Coming Soon" : "Available", published: Boolean(body.published) };
}

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("courses").select("*, course_modules(id, title, order_index, course_lessons(id, slug, title, description, duration, video_url, content, published, order_index))").eq("id", params.id).single();
  if (error) return Response.json({ error: "Course not found." }, { status: 404 });
  return Response.json({ course: data });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const values = bodyToCourse(await request.json());
    if (!values.slug || !values.title || !values.category || !values.level || !values.instructor) return Response.json({ error: "Slug, title, category, level and instructor are required." }, { status: 400 });
    const { data, error } = await supabase.from("courses").update(values).eq("id", params.id).select().single();
    if (error) return Response.json({ error: "Could not update that course." }, { status: 400 });
    return Response.json({ course: data });
  } catch { return Response.json({ error: "Please send a valid course." }, { status: 400 }); }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("courses").delete().eq("id", params.id);
  if (error) return Response.json({ error: "Could not delete that course." }, { status: 400 });
  return Response.json({ ok: true });
}
