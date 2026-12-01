"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { courseLevels } from "../../data/courses";

type Resource = "portrait" | "course";
type FormState = Record<string, string | boolean>;

const portraitDefaults: FormState = { title: "", slug: "", category: "People", medium: "", base_price: "", summary: "", description: "", story: "", story_quote: "", image: "", image_alt: "", lead_days_min: "10", lead_days_max: "16", featured: false, published: false };
const courseDefaults: FormState = { title: "", slug: "", category: "Drawing Basics", level: "Beginner", duration: "", short_description: "", description: "", thumbnail: "", thumbnail_alt: "", instructor: "", instructor_bio: "", what_you_will_learn: "", requirements: "", status: "Available", published: false };

export function AdminResourceForm({ resource, id, initial }: { resource: Resource; id?: string; initial?: Partial<FormState> }) {
  const router = useRouter();
  const [values, setValues] = useState<FormState>({ ...(resource === "portrait" ? portraitDefaults : courseDefaults), ...(initial ?? {}) } as FormState);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isPortrait = resource === "portrait";
  function update(key: string, value: string | boolean) { setValues((current) => ({ ...current, [key]: value })); setMessage(""); setError(""); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    const payload = { ...values, base_price: Number(values.base_price), lead_days_min: Number(values.lead_days_min), lead_days_max: Number(values.lead_days_max), what_you_will_learn: String(values.what_you_will_learn).split("\n").map((item) => item.trim()).filter(Boolean), requirements: String(values.requirements).split("\n").map((item) => item.trim()).filter(Boolean) };
    const response = await fetch(id ? `/api/admin/${resource}s/${id}` : `/api/admin/${resource}s`, { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const result = await response.json(); setSaving(false);
    if (!response.ok) return setError(result.error || "Could not save changes.");
    setMessage("Saved successfully."); if (!id && result[resource]?.id) router.replace(`/admin/${resource}s/${result[resource].id}/edit`);
  }
  return <form className="admin-form" onSubmit={submit} noValidate>
    <div className="admin-form-grid">
      <Field label="Title" value={String(values.title)} required onChange={(value) => update("title", value)} />
      <Field label="Slug" value={String(values.slug)} required onChange={(value) => update("slug", value)} />
      <Field label="Category" value={String(values.category)} required onChange={(value) => update("category", value)} />
      {isPortrait ? <><Field label="Medium" value={String(values.medium)} onChange={(value) => update("medium", value)} /><Field label="Base price (INR)" value={String(values.base_price)} type="number" required onChange={(value) => update("base_price", value)} /><Field label="Lead days minimum" value={String(values.lead_days_min)} type="number" onChange={(value) => update("lead_days_min", value)} /><Field label="Lead days maximum" value={String(values.lead_days_max)} type="number" onChange={(value) => update("lead_days_max", value)} /></> : <><Field label="Level" value={String(values.level)} select options={courseLevels} onChange={(value) => update("level", value)} /><Field label="Duration" value={String(values.duration)} onChange={(value) => update("duration", value)} /><Field label="Instructor" value={String(values.instructor)} required onChange={(value) => update("instructor", value)} /><Field label="Status" value={String(values.status)} select options={["Available", "Coming Soon"]} onChange={(value) => update("status", value)} /></>}
      <Field label={isPortrait ? "Image URL" : "Thumbnail URL"} value={String(values[isPortrait ? "image" : "thumbnail"])} wide onChange={(value) => update(isPortrait ? "image" : "thumbnail", value)} />
      <Field label={isPortrait ? "Image alt text" : "Thumbnail alt text"} value={String(values[isPortrait ? "image_alt" : "thumbnail_alt"])} wide onChange={(value) => update(isPortrait ? "image_alt" : "thumbnail_alt", value)} />
      {isPortrait ? <><Field label="Summary" value={String(values.summary)} wide onChange={(value) => update("summary", value)} /><Field label="Description" value={String(values.description)} wide textarea onChange={(value) => update("description", value)} /><Field label="Story" value={String(values.story)} wide textarea onChange={(value) => update("story", value)} /><Field label="Story quote" value={String(values.story_quote)} wide onChange={(value) => update("story_quote", value)} /></> : <><Field label="Short description" value={String(values.short_description)} wide onChange={(value) => update("short_description", value)} /><Field label="Description" value={String(values.description)} wide textarea onChange={(value) => update("description", value)} /><Field label="Instructor bio" value={String(values.instructor_bio)} wide textarea onChange={(value) => update("instructor_bio", value)} /><Field label="What students will learn (one per line)" value={String(values.what_you_will_learn)} wide textarea onChange={(value) => update("what_you_will_learn", value)} /><Field label="Requirements (one per line)" value={String(values.requirements)} wide textarea onChange={(value) => update("requirements", value)} /></>}
    </div>
    <div className="admin-checks"><label><input type="checkbox" checked={Boolean(values.published)} onChange={(event) => update("published", event.target.checked)} /> Published</label>{isPortrait && <label><input type="checkbox" checked={Boolean(values.featured)} onChange={(event) => update("featured", event.target.checked)} /> Featured</label>}</div>
    {error && <p className="admin-feedback admin-error" role="alert">{error}</p>}{message && <p className="admin-feedback admin-success" role="status">{message}</p>}
    <div className="admin-form-actions"><Link className="button button-outline" href={`/admin/${resource}s`}>Cancel</Link><button className="button button-dark" type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button></div>
  </form>;
}

function Field({ label, value, required, wide, textarea, type = "text", select, options, onChange }: { label: string; value: string; required?: boolean; wide?: boolean; textarea?: boolean; type?: string; select?: boolean; options?: string[]; onChange: (value: string) => void }) {
  return <label className={`admin-field${wide ? " wide" : ""}`}><span>{label}{required ? " *" : ""}</span>{textarea ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} required={required} /> : select ? <select value={value} onChange={(event) => onChange(event.target.value)}>{options?.map((option) => <option key={option}>{option}</option>)}</select> : <input value={value} onChange={(event) => onChange(event.target.value)} type={type} required={required} />}</label>;
}
