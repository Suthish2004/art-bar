"use client";

import Link from "next/link";
import { useState } from "react";

export function AdminList({ resource, initialItems }: { resource: "portrait" | "course"; initialItems: Array<Record<string, unknown>> }) {
  const [items, setItems] = useState(initialItems);
  const [message, setMessage] = useState("");
  async function remove(item: Record<string, unknown>) {
    if (!window.confirm(`Delete ${String(item.title)}? This cannot be undone.`)) return;
    const response = await fetch(`/api/admin/${resource}s/${item.id}`, { method: "DELETE" });
    if (!response.ok) return setMessage("Could not delete that item.");
    setItems((current) => current.filter((entry) => entry.id !== item.id)); setMessage("Deleted.");
  }
  return <>{message && <p className="admin-feedback admin-success" role="status">{message}</p>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Title</th><th>Status</th><th>Slug</th><th>Actions</th></tr></thead><tbody>{items.map((item) => <tr key={String(item.id)}><td><strong>{String(item.title)}</strong></td><td><span className={Boolean(item.published) ? "admin-published" : "admin-draft"}>{Boolean(item.published) ? "Published" : "Draft"}</span></td><td>{String(item.slug)}</td><td><Link href={`/admin/${resource}s/${item.id}/edit`}>Edit</Link><button type="button" onClick={() => remove(item)}>Delete</button>{resource === "course" && <Link href={`/admin/courses/${item.id}/lessons`}>Curriculum</Link>}</td></tr>)}</tbody></table></div></>;
}
