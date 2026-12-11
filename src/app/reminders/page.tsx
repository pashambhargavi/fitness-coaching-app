"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, Loader2, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface Reminder {
  id: string;
  type: string;
  title: string;
  timeOfDay: string;
  channel: string;
  enabled: boolean;
}

const PRESETS = [
  { type: "HYDRATION", title: "Morning Hydration (500ml)", timeOfDay: "08:00" },
  { type: "MEAL", title: "Log Lunch Photo", timeOfDay: "13:00" },
  { type: "HABIT", title: "Evening Habit Check-off", timeOfDay: "20:00" },
  { type: "CHECKIN", title: "Weekly Sunday Check-in", timeOfDay: "10:00" },
];

export default function RemindersPage() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("HABIT");
  const [timeOfDay, setTimeOfDay] = useState("09:00");
  const [channel, setChannel] = useState("IN_APP");
  const [saving, setSaving] = useState(false);
  const [notifStatus, setNotifStatus] = useState("");

  useEffect(() => {
    async function load() {
      const [meRes, remRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/reminders"),
      ]);
      if (meRes.ok) {
        const me = await meRes.json();
        setUser(me.user);
      }
      if (remRes.ok) {
        const rem = await remRes.json();
        setReminders(rem.reminders ?? []);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function createReminder(payload: {
    type: string;
    title: string;
    timeOfDay: string;
    channel: string;
  }) {
    setSaving(true);
    try {
      const res = await fetch("/api/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.reminder) {
        setReminders((prev) => [...prev, data.reminder]);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await createReminder({ type, title: title.trim(), timeOfDay, channel });
    setTitle("");
  }

  async function toggleReminder(r: Reminder) {
    const res = await fetch(`/api/reminders/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !r.enabled }),
    });
    if (res.ok) {
      setReminders((prev) =>
        prev.map((item) =>
          item.id === r.id ? { ...item, enabled: !item.enabled } : item
        )
      );
    }
  }

  async function deleteReminder(id: string) {
    const res = await fetch(`/api/reminders/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReminders((prev) => prev.filter((r) => r.id !== id));
    }
  }

  async function testPushNotification() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifStatus("Browser notifications are not supported here.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      new Notification("FitPulse Accountability Reminder", {
        body: "Time to log your meal photo and check off today's habits!",
      });
      setNotifStatus("Test notification sent!");
    } else {
      setNotifStatus("Notification permission was not granted.");
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Automated Reminders &amp; Notifications
            </h1>
            <p className="text-sm text-slate-600">
              Stay consistent with scheduled prompts for meals, habits, and
              weekly check-ins.
            </p>
          </div>
          <button
            type="button"
            onClick={testPushNotification}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <BellRing className="h-4 w-4 text-emerald-600" />
            Test Browser Alert
          </button>
        </div>

        {notifStatus && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800">
            {notifStatus}
          </div>
        )}

        {/* Quick Presets */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 text-sm">
            1-Click Accountability Presets
          </h2>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.title}
                type="button"
                disabled={saving}
                onClick={() =>
                  createReminder({ ...p, channel: "IN_APP" })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-emerald-600" />
                {p.title} ({p.timeOfDay})
              </button>
            ))}
          </div>
        </section>

        {/* Custom Reminder Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h2 className="font-bold text-slate-900">Create Custom Reminder</h2>
          <div className="grid sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reminder title..."
              className="sm:col-span-2 rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="HABIT">Habit</option>
              <option value="MEAL">Meal</option>
              <option value="CHECKIN">Check-in</option>
              <option value="HYDRATION">Hydration</option>
            </select>
            <input
              type="time"
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="IN_APP">In-App</option>
              <option value="PUSH">Browser Push</option>
              <option value="EMAIL">Email</option>
            </select>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Reminder
            </button>
          </div>
        </form>

        {/* Active Reminders List */}
        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-600" />
            <h2 className="font-bold text-slate-900">
              Your Scheduled Reminders ({reminders.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-200">
            {reminders.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">
                No reminders configured yet. Use a preset above to get started.
              </p>
            ) : (
              reminders.map((r) => (
                <div
                  key={r.id}
                  className="p-4 sm:px-5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm text-slate-900">
                      {r.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {r.timeOfDay} • {r.type} • {r.channel}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleReminder(r)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                        r.enabled
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {r.enabled ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteReminder(r.id)}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
