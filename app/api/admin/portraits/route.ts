import { getAdminApiClient } from "../../../../lib/admin/server";

function text(value: unknown, max = 10000) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function bodyToPortrait(body: Record<string, unknown>) {
  return {
    slug: text(body.slug, 120).toLowerCase(), title: text(body.title, 160), category: text(body.category, 60), medium: text(body.medium, 120),
    base_price: Number(body.base_price), summary: text(body.summary), description: text(body.description), story: text(body.story), story_quote: text(body.story_quote, 500),
    image: text(body.image, 1000), image_alt: text(body.image_alt, 300), gallery: Array.isArray(body.gallery) ? body.gallery : [], lead_days_min: Number(body.lead_days_min), lead_days_max: Number(body.lead_days_max), featured: Boolean(body.featured), published: Boolean(body.published), reviews: Array.isArray(body.reviews) ? body.reviews : []
  };
}

export async function GET() {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase.from("portraits").select("*").order("created_at", { ascending: false });
  if (error) return Response.json({ error: "Could not load portraits." }, { status: 500 });
  return Response.json({ portraits: data });
}

export async function POST(request: Request) {
  const supabase = await getAdminApiClient();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const values = bodyToPortrait(await request.json());
    if (!values.slug || !values.title || !values.category || !Number.isFinite(values.base_price) || values.base_price < 0) return Response.json({ error: "Slug, title, category and a valid base price are required." }, { status: 400 });
    const { data, error } = await supabase.from("portraits").insert(values).select().single();
    if (error) return Response.json({ error: "Could not create that portrait." }, { status: 400 });
    return Response.json({ portrait: data }, { status: 201 });
  } catch { return Response.json({ error: "Please send a valid portrait." }, { status: 400 }); }
}
