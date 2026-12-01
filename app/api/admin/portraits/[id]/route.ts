import { getAdminApiClient } from "../../../../../lib/admin/server";

function text(value: unknown, max = 10000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function bodyToPortrait(body: Record<string, unknown>) {
  return {
    slug: text(body.slug, 120).toLowerCase(), title: text(body.title, 160), category: text(body.category, 60), medium: text(body.medium, 120), base_price: Number(body.base_price),
    summary: text(body.summary), description: text(body.description), story: text(body.story), story_quote: text(body.story_quote, 500), image: text(body.image, 1000), image_alt: text(body.image_alt, 300), gallery: Array.isArray(body.gallery) ? body.gallery : [], lead_days_min: Number(body.lead_days_min), lead_days_max: Number(body.lead_days_max), featured: Boolean(body.featured), published: Boolean(body.published), reviews: Array.isArray(body.reviews) ? body.reviews : []
  };
}

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("portraits").select("*").eq("id", params.id).single();
  if (error) return Response.json({ error: "Portrait not found." }, { status: 404 });
  return Response.json({ portrait: data });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const values = bodyToPortrait(await request.json());
    if (!values.slug || !values.title || !values.category || !Number.isFinite(values.base_price) || values.base_price < 0) return Response.json({ error: "Slug, title, category and a valid base price are required." }, { status: 400 });
    const { data, error } = await supabase.from("portraits").update(values).eq("id", params.id).select().single();
    if (error) return Response.json({ error: "Could not update that portrait." }, { status: 400 });
    return Response.json({ portrait: data });
  } catch { return Response.json({ error: "Please send a valid portrait." }, { status: 400 }); }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { error } = await supabase.from("portraits").delete().eq("id", params.id);
  if (error) return Response.json({ error: "Could not delete that portrait." }, { status: 400 });
  return Response.json({ ok: true });
}
