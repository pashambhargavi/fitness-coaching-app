"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";

export interface ContentRecord {
  id: string;
  title: string;
  category: string;
  body: string;
  author: { name: string };
}

export function AdminContentManager({
  initialItems,
}: {
  initialItems: ContentRecord[];
}) {
  const [items, setItems] = useState<ContentRecord[]>(initialItems);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("NUTRITION");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, body }),
      });
      const data = await res.json();
      if (res.ok && data.item) {
        setItems((prev) => [data.item, ...prev]);
        setTitle("");
        setBody("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/content/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-5">
      <form
        onSubmit={handlePublish}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
      >
        <h3 className="font-bold text-slate-900 text-sm">
          Publish New Coaching Content
        </h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article or recipe title..."
            className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="NUTRITION">Nutrition</option>
            <option value="WORKOUT">Workout</option>
            <option value="MINDSET">Mindset</option>
            <option value="RECIPE">Recipe</option>
          </select>
        </div>
        <textarea
          rows={2}
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Content summary or coaching guide..."
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Publish Content
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm divide-y divide-slate-200">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-4 sm:px-5 flex items-start justify-between gap-3"
          >
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-slate-900">{item.title}</h4>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {item.category}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{item.body}</p>
              <p className="mt-1.5 text-xs text-slate-400">
                Author: {item.author.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(item.id)}
              className="text-slate-400 hover:text-red-600 cursor-pointer"
              title="Delete content"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
