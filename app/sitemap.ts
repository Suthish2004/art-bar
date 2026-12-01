import type { MetadataRoute } from "next";
import { courses } from "../data/courses";
import { portraits } from "../data/portraits";
import { getPublishedCourses, getPublishedPortraits } from "../lib/cms/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [publishedPortraits, publishedCourses] = await Promise.all([getPublishedPortraits(), getPublishedCourses()]);
  const publicPortraits = publishedPortraits.length > 0 ? publishedPortraits : portraits;
  const publicCourses = publishedCourses.length > 0 ? publishedCourses : courses.filter((course) => course.status !== "Coming Soon");

  return [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/portraits`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/courses`, changeFrequency: "weekly", priority: 0.8 },
    ...publicPortraits.map((portrait) => ({ url: `${siteUrl}/portraits/${portrait.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...publicCourses.map((course) => ({ url: `${siteUrl}/courses/${course.slug}`, changeFrequency: "monthly" as const, priority: 0.7 }))
  ];
}