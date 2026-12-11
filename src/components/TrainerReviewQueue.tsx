"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export interface PendingCheckIn {
  id: string;
  clientName: string;
  weekStartDate: string;
  weightKg: number | null;
  adherenceScore: number;
  energyScore: number;
  sleepQuality: number;
  wins: string | null;
  challenges: string | null;
  trainerReview: string | null;
}

export function TrainerReviewQueue({
  initialCheckIns,
}: {
  initialCheckIns: PendingCheckIn[];
}) {
  const [items, setItems] = useState<PendingCheckIn[]>(initialCheckIns);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  async function submitReview(id: string) {
    const text = (drafts[id] ?? "").trim();
    if (!text) return;
    setSavingId(id);
    try {
      const res = await fetch(`/api/checkins/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trainerReview: text }),
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, trainerReview: text } : item
          )
        );
      }
    } finally {
      setSavingId(null);
    }
  }

  if (items.length === 0) {
    return (
      <p className="p-6 text-sm text-slate-500">
        No client weekly check-ins submitted yet.
      </p>
    );
  }

  return (
    <div className="divide-y divide-slate-200">
      {items.map((ci) => (
        <div key={ci.id} className="p-4 sm:px-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-slate-900 text-sm">
              {ci.clientName} — Week of {ci.weekStartDate}
            </p>
            <span className="text-xs font-semibold text-emerald-700">
              Adherence {ci.adherenceScore}/10 • Energy {ci.energyScore}/10 •
              Sleep {ci.sleepQuality}/10
              {ci.weightKg ? ` • ${ci.weightKg} kg` : ""}
            </span>
          </div>

          {ci.wins && (
            <p className="text-xs text-slate-700">
              <span className="font-semibold">Wins:</span> {ci.wins}
            </p>
          )}
          {ci.challenges && (
            <p className="text-xs text-slate-700">
              <span className="font-semibold">Challenges:</span> {ci.challenges}
            </p>
          )}

          {ci.trainerReview ? (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>
                <span className="font-semibold">Reviewed:</span>{" "}
                {ci.trainerReview}
              </span>
            </div>
          ) : (
            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={drafts[ci.id] ?? ""}
                onChange={(e) =>
                  setDrafts((prev) => ({ ...prev, [ci.id]: e.target.value }))
                }
                placeholder="Write coach feedback for this check-in..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="button"
                disabled={savingId === ci.id}
                onClick={() => submitReview(ci.id)}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
