import { getAdminApiClient } from "../../../../lib/admin/server";

function text(value: unknown, max = 10000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function array(value: unknown) { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean) : []; }
function bodyToCourse(body: Record<string, unknown>) {
  return { slug: text(body.slug, 120).toLowerCase(), title: text(body.title, 160), short_description: text(body.short_description, 1000), description: text(body.description), thumbnail: text(body.thumbnail, 1000), thumbnail_alt: text(body.thumbnail_alt, 300), category: text(body.category, 80), level: text(body.level, 30), duration: text(body.duration, 80), instructor: text(body.instructor, 120), instructor_bio: text(body.instructor_bio), what_you_will_learn: array(body.what_you_will_learn), requirements: array(body.requirements), status: body.status === "Coming Soon" ? "Coming Soon" : "Available", published: Boolean(body.published) };
}

export async function GET() {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("courses").select("*, course_modules(id, title, order_index, course_lessons(id, slug, title, description, duration, video_url, content, published, order_index))").order("created_at", { ascending: false });
  if (error) return Response.json({ error: "Could not load courses." }, { status: 500 });
  return Response.json({ courses: data });
}

export async function POST(request: Request) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const values = bodyToCourse(await request.json());
    if (!values.slug || !values.title || !values.category || !values.level || !values.instructor) return Response.json({ error: "Slug, title, category, level and instructor are required." }, { status: 400 });
    const { data, error } = await supabase.from("courses").insert(values).select().single();
    if (error) return Response.json({ error: "Could not create that course." }, { status: 400 });
    return Response.json({ course: data }, { status: 201 });
  } catch { return Response.json({ error: "Please send a valid course." }, { status: 400 }); }
}
