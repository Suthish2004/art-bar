import { getAdminApiClient } from "../../../../../../lib/admin/server";

function text(value: unknown, max = 10000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function number(value: unknown, fallback = 0) { const parsed = Number(value); return Number.isFinite(parsed) ? parsed : fallback; }

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const moduleTitle = text(body.module_title, 160);
    const moduleId = text(body.module_id, 80);
    let targetModuleId = moduleId;
    if (!targetModuleId && moduleTitle) {
      const { data: module, error: moduleError } = await supabase.from("course_modules").insert({ course_id: params.id, title: moduleTitle, order_index: number(body.module_order) }).select().single();
      if (moduleError) return Response.json({ error: "Could not create the module." }, { status: 400 });
      if (!text(body.title)) return Response.json({ module }, { status: 201 });
      targetModuleId = module.id;
    }
    if (!targetModuleId) return Response.json({ error: "A module is required." }, { status: 400 });
    const lesson = { module_id: targetModuleId, slug: text(body.slug, 120).toLowerCase(), title: text(body.title, 160), description: text(body.description), duration: text(body.duration, 80), video_url: text(body.video_url, 1000) || null, content: text(body.content), published: Boolean(body.published), order_index: number(body.lesson_order) };
    if (!lesson.slug || !lesson.title) return Response.json({ error: "Lesson slug and title are required." }, { status: 400 });
    const { data, error } = await supabase.from("course_lessons").insert(lesson).select().single();
    if (error) return Response.json({ error: "Could not create that lesson." }, { status: 400 });
    return Response.json({ lesson: data }, { status: 201 });
  } catch { return Response.json({ error: "Please send valid curriculum data." }, { status: 400 }); }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const table = body.type === "module" ? "course_modules" : "course_lessons";
    const id = text(body.id, 80);
    if (!id) return Response.json({ error: "Curriculum item id is required." }, { status: 400 });
    const values = body.type === "module" ? { title: text(body.title, 160), order_index: number(body.order_index) } : { slug: text(body.slug, 120).toLowerCase(), title: text(body.title, 160), description: text(body.description), duration: text(body.duration, 80), video_url: text(body.video_url, 1000) || null, content: text(body.content), published: Boolean(body.published), order_index: number(body.order_index) };
    const { data, error } = await supabase.from(table).update(values).eq("id", id).select().single();
    if (error) return Response.json({ error: "Could not update that curriculum item." }, { status: 400 });
    return Response.json({ item: data });
  } catch { return Response.json({ error: "Please send valid curriculum data." }, { status: 400 }); }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const table = body.type === "module" ? "course_modules" : "course_lessons";
  const id = text(body.id, 80);
  if (!id) return Response.json({ error: "Curriculum item id is required." }, { status: 400 });
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return Response.json({ error: "Could not delete that curriculum item." }, { status: 400 });
  return Response.json({ ok: true });
}
