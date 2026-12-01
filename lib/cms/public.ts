import { getSupabaseServerClient } from "../supabase/server";
import { courses as localCourses, getCourse as getLocalCourse, getCourseLessons, type Course } from "../../data/courses";
import { portraits as localPortraits, getPortrait as getLocalPortrait, type Portrait, type PortraitCategory } from "../../data/portraits";

type CmsPortrait = Record<string, unknown>;
type CmsCourse = Record<string, unknown> & { course_modules?: Array<Record<string, unknown> & { course_lessons?: Array<Record<string, unknown>> }> };

function jsonArray<T>(value: unknown, fallback: T[]): T[] { return Array.isArray(value) ? value as T[] : fallback; }
function cmsPortrait(row: CmsPortrait): Portrait | null {
  const category = row.category as PortraitCategory;
  if (!row.slug || !row.title || !row.image || !["People", "Couples", "Family", "Children", "Pets", "Custom"].includes(category)) return null;
  const local = getLocalPortrait(String(row.slug));
  return {
    slug: String(row.slug), title: String(row.title), category, medium: String(row.medium ?? ""), basePrice: Number(row.base_price ?? 0), summary: String(row.summary ?? ""), description: String(row.description ?? ""), story: String(row.story ?? ""), storyQuote: String(row.story_quote ?? ""), image: String(row.image), imageAlt: String(row.image_alt ?? row.title), gallery: jsonArray(row.gallery, local?.gallery ?? []), leadDays: { min: Number(row.lead_days_min ?? 10), max: Number(row.lead_days_max ?? 16) }, featured: Boolean(row.featured), publishedAt: String(row.updated_at ?? new Date().toISOString()), reviews: jsonArray(row.reviews, local?.reviews ?? [])
  };
}
function cmsCourse(row: CmsCourse): Course | null {
  if (!row.slug || !row.title) return null;
  const local = getLocalCourse(String(row.slug));
  const modules = (row.course_modules ?? []).sort((a, b) => Number(a.order_index ?? 0) - Number(b.order_index ?? 0)).map((module) => ({ title: String(module.title ?? "Untitled module"), lessons: (module.course_lessons ?? []).filter((lesson) => Boolean(lesson.published)).sort((a, b) => Number(a.order_index ?? 0) - Number(b.order_index ?? 0)).map((lesson) => ({ id: String(lesson.id ?? ""), slug: String(lesson.slug ?? ""), title: String(lesson.title ?? "Untitled lesson"), description: String(lesson.description ?? ""), duration: String(lesson.duration ?? ""), videoUrl: lesson.video_url ? String(lesson.video_url) : undefined, content: String(lesson.content ?? "") })) }));
  const curriculum = modules.length > 0 ? modules : local?.curriculum ?? [];
  return { id: String(row.id ?? local?.id ?? row.slug), slug: String(row.slug), title: String(row.title), shortDescription: String(row.short_description ?? local?.shortDescription ?? ""), description: String(row.description ?? local?.description ?? ""), thumbnail: String(row.thumbnail ?? local?.thumbnail ?? ""), thumbnailAlt: String(row.thumbnail_alt ?? local?.thumbnailAlt ?? row.title), category: (String(row.category ?? local?.category ?? "Drawing Basics") as Course["category"]), level: (String(row.level ?? local?.level ?? "Beginner") as Course["level"]), duration: String(row.duration ?? local?.duration ?? ""), lessonCount: curriculum.reduce((count, module) => count + module.lessons.length, 0) || Number(local?.lessonCount ?? 0), instructor: String(row.instructor ?? local?.instructor ?? ""), instructorBio: String(row.instructor_bio ?? local?.instructorBio ?? ""), whatYouWillLearn: jsonArray(row.what_you_will_learn, local?.whatYouWillLearn ?? []), requirements: jsonArray(row.requirements, local?.requirements ?? []), curriculum, status: (String(row.status ?? local?.status ?? "Available") as Course["status"]) };
}

export async function getPublishedPortraits() {
  const supabase = getSupabaseServerClient();
  if (!supabase) return localPortraits;
  const { data } = await supabase.from("portraits").select("*").eq("published", true).order("updated_at", { ascending: false });
  const mapped = (data ?? []).map(cmsPortrait).filter((item): item is Portrait => Boolean(item));
  return mapped.length > 0 ? mapped : localPortraits;
}
export async function getPublishedPortrait(slug: string) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return getLocalPortrait(slug);
  const { data } = await supabase.from("portraits").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  return data ? cmsPortrait(data) : getLocalPortrait(slug);
}
export async function getPublishedCourses() {
  const supabase = getSupabaseServerClient();
  if (!supabase) return localCourses;
  const { data } = await supabase.from("courses").select("*, course_modules(title, order_index, course_lessons(id, slug, title, description, duration, video_url, content, published, order_index))").eq("published", true).order("updated_at", { ascending: false });
  const mapped = (data ?? []).map(cmsCourse).filter((item): item is Course => Boolean(item));
  return mapped.length > 0 ? mapped : localCourses;
}
export async function getPublishedCourse(slug: string) {
  const supabase = getSupabaseServerClient();
  if (!supabase) return getLocalCourse(slug);
  const { data } = await supabase.from("courses").select("*, course_modules(title, order_index, course_lessons(id, slug, title, description, duration, video_url, content, published, order_index))").eq("slug", slug).eq("published", true).maybeSingle();
  return data ? cmsCourse(data) : getLocalCourse(slug);
}
