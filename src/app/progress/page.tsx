"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Scale,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface WeeklyCheckIn {
  id: string;
  weekStartDate: string;
  weightKg: number | null;
  adherenceScore: number;
  energyScore: number;
  sleepQuality: number;
  wins: string | null;
  challenges: string | null;
  trainerReview: string | null;
  createdAt: string;
}

interface BodyMeasurement {
  id: string;
  weightKg: number;
  bodyFatPct: number | null;
  waistCm: number | null;
  chestCm: number | null;
  hipsCm: number | null;
  armsCm: number | null;
  thighsCm: number | null;
  recordedAt: string;
}

interface TransformationPhoto {
  id: string;
  angle: string;
  phase: string;
  photoUrl: string;
  weightKg: number | null;
  notes: string | null;
  takenAt: string;
}

function WeightTrendChart({ data }: { data: BodyMeasurement[] }) {
  if (data.length < 2) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
        Log at least 2 weight entries to see your progress trend chart.
      </div>
    );
  }

  const weights = data.map((d) => d.weightKg);
  const minW = Math.min(...weights) - 1;
  const maxW = Math.max(...weights) + 1;
  const range = Math.max(1, maxW - minW);
  const width = 520;
  const height = 160;
  const padX = 24;
  const padY = 20;

  const points = data.map((d, idx) => {
    const x =
      padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((d.weightKg - minW) / range) * (height - padY * 2);
    return { x, y, weight: d.weightKg, date: d.recordedAt.slice(0, 10) };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-44 rounded-xl bg-slate-50 border border-slate-200"
      >
        <polyline
          fill="none"
          stroke="#059669"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polyline}
        />
        {points.map((p, idx) => (
          <g key={idx}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#059669" />
            <text
              x={p.x}
              y={p.y - 10}
              textAnchor="middle"
              fontSize="10"
              fill="#0f172a"
              fontWeight="600"
            >
              {p.weight}kg
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function ProgressPage() {
  const [user, setUser] = useState<{
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [tab, setTab] = useState<"checkins" | "body" | "photos">("checkins");
  const [loading, setLoading] = useState(true);

  const [checkIns, setCheckIns] = useState<WeeklyCheckIn[]>([]);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [photos, setPhotos] = useState<TransformationPhoto[]>([]);

  // Check-in form
  const [weekStartDate, setWeekStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [ciWeight, setCiWeight] = useState("");
  const [adherenceScore, setAdherenceScore] = useState(8);
  const [energyScore, setEnergyScore] = useState(8);
  const [sleepQuality, setSleepQuality] = useState(7);
  const [wins, setWins] = useState("");
  const [challenges, setChallenges] = useState("");
  const [savingCi, setSavingCi] = useState(false);

  // Measurement form
  const [mWeight, setMWeight] = useState("");
  const [mBodyFat, setMBodyFat] = useState("");
  const [mWaist, setMWaist] = useState("");
  const [mChest, setMChest] = useState("");
  const [mHips, setMHips] = useState("");
  const [savingM, setSavingM] = useState(false);

  // Photo form
  const [angle, setAngle] = useState("FRONT");
  const [phase, setPhase] = useState("PROGRESS");
  const [pWeight, setPWeight] = useState("");
  const [pNotes, setPNotes] = useState("");
  const [pFile, setPFile] = useState<File | null>(null);
  const [savingPhoto, setSavingPhoto] = useState(false);

  useEffect(() => {
    async function load() {
      const [meRes, ciRes, mRes, pRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/checkins"),
        fetch("/api/measurements"),
        fetch("/api/photos"),
      ]);
      if (meRes.ok) {
        const me = await meRes.json();
        setUser(me.user);
      }
      if (ciRes.ok) {
        const ci = await ciRes.json();
        setCheckIns(ci.checkIns ?? []);
      }
      if (mRes.ok) {
        const m = await mRes.json();
        setMeasurements(m.measurements ?? []);
      }
      if (pRes.ok) {
        const p = await pRes.json();
        setPhotos(p.photos ?? []);
      }
      setLoading(false);
    }
    load();
  }, []);

  async function submitCheckIn(e: React.FormEvent) {
    e.preventDefault();
    setSavingCi(true);
    try {
      const res = await fetch("/api/checkins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekStartDate,
          weightKg: ciWeight ? Number(ciWeight) : null,
          adherenceScore,
          energyScore,
          sleepQuality,
          wins,
          challenges,
        }),
      });
      const data = await res.json();
      if (res.ok && data.checkIn) {
        setCheckIns((prev) => [data.checkIn, ...prev]);
        setWins("");
        setChallenges("");
        setCiWeight("");
        if (data.checkIn.weightKg) {
          const mRes = await fetch("/api/measurements");
          if (mRes.ok) {
            const mData = await mRes.json();
            setMeasurements(mData.measurements ?? []);
          }
        }
      }
    } finally {
      setSavingCi(false);
    }
  }

  async function submitMeasurement(e: React.FormEvent) {
    e.preventDefault();
    if (!mWeight) return;
    setSavingM(true);
    try {
      const res = await fetch("/api/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weightKg: Number(mWeight),
          bodyFatPct: mBodyFat || null,
          waistCm: mWaist || null,
          chestCm: mChest || null,
          hipsCm: mHips || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.measurement) {
        setMeasurements((prev) => [...prev, data.measurement]);
        setMWeight("");
        setMBodyFat("");
        setMWaist("");
        setMChest("");
        setMHips("");
      }
    } finally {
      setSavingM(false);
    }
  }

  async function submitPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!pFile) return;
    setSavingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("angle", angle);
      fd.append("phase", phase);
      if (pWeight) fd.append("weightKg", pWeight);
      if (pNotes) fd.append("notes", pNotes);
      fd.append("photo", pFile);

      const res = await fetch("/api/photos", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.photo) {
        setPhotos((prev) => [...prev, data.photo]);
        setPFile(null);
        setPNotes("");
        setPWeight("");
      }
    } finally {
      setSavingPhoto(false);
    }
  }

  async function deletePhoto(id: string) {
    const res = await fetch(`/api/photos/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
    }
  }

  const weightDelta = useMemo(() => {
    if (measurements.length < 2) return null;
    const first = measurements[0].weightKg;
    const latest = measurements[measurements.length - 1].weightKg;
    return Number((latest - first).toFixed(1));
  }, [measurements]);

  const beforePhoto = photos.find((p) => p.phase === "BEFORE") ?? photos[0];
  const afterPhoto =
    [...photos].reverse().find((p) => p.phase === "AFTER") ??
    (photos.length > 1 ? photos[photos.length - 1] : undefined);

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Progress, Check-ins &amp; Transformation
            </h1>
            <p className="text-sm text-slate-600">
              Weekly accountability check-ins, body composition, and photo
              comparisons.
            </p>
          </div>
          {weightDelta !== null && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-sm font-semibold text-emerald-800">
              <TrendingDown className="h-4 w-4" />
              Net Change: {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          {[
            { id: "checkins", label: "Weekly Check-ins", icon: ClipboardList },
            { id: "body", label: "Body Composition", icon: Scale },
            { id: "photos", label: "Transformation Gallery", icon: Camera },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: WEEKLY CHECK-INS */}
        {tab === "checkins" && (
          <div className="space-y-6">
            <form
              onSubmit={submitCheckIn}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <h2 className="font-bold text-slate-900">
                Submit Weekly Check-in
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Week Starting
                  </label>
                  <input
                    type="date"
                    value={weekStartDate}
                    onChange={(e) => setWeekStartDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500">
                    Current Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={ciWeight}
                    onChange={(e) => setCiWeight(e.target.value)}
                    placeholder="e.g. 81.4"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nutrition Adherence: {adherenceScore}/10
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={adherenceScore}
                    onChange={(e) => setAdherenceScore(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Energy Level: {energyScore}/10
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={energyScore}
                    onChange={(e) => setEnergyScore(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Sleep Quality: {sleepQuality}/10
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={sleepQuality}
                    onChange={(e) => setSleepQuality(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-600"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <textarea
                  rows={2}
                  value={wins}
                  onChange={(e) => setWins(e.target.value)}
                  placeholder="Biggest wins this week..."
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                  placeholder="Challenges or questions for your coach..."
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingCi}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {savingCi ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Submit Check-in
              </button>
            </form>

            <div className="space-y-3">
              {checkIns.map((ci) => (
                <div
                  key={ci.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      Week of {ci.weekStartDate}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      Adherence {ci.adherenceScore}/10 • Energy {ci.energyScore}
                      /10 • Sleep {ci.sleepQuality}/10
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
                      <span className="font-semibold">Challenges:</span>{" "}
                      {ci.challenges}
                    </p>
                  )}
                  {ci.trainerReview && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-950">
                      <span className="font-semibold">Coach Review:</span>{" "}
                      {ci.trainerReview}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: BODY COMPOSITION */}
        {tab === "body" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h2 className="font-bold text-slate-900">Weight Trend</h2>
              <WeightTrendChart data={measurements} />
            </div>

            <form
              onSubmit={submitMeasurement}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <h2 className="font-bold text-slate-900">
                Log Body Measurements
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <input
                  type="number"
                  step="0.1"
                  required
                  value={mWeight}
                  onChange={(e) => setMWeight(e.target.value)}
                  placeholder="Weight (kg)*"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  value={mBodyFat}
                  onChange={(e) => setMBodyFat(e.target.value)}
                  placeholder="Body Fat %"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  value={mWaist}
                  onChange={(e) => setMWaist(e.target.value)}
                  placeholder="Waist (cm)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  value={mChest}
                  onChange={(e) => setMChest(e.target.value)}
                  placeholder="Chest (cm)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  value={mHips}
                  onChange={(e) => setMHips(e.target.value)}
                  placeholder="Hips (cm)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={savingM}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {savingM && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Measurement
              </button>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Weight</th>
                    <th className="px-4 py-3">Body Fat</th>
                    <th className="px-4 py-3">Waist</th>
                    <th className="px-4 py-3">Chest</th>
                    <th className="px-4 py-3">Hips</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {[...measurements].reverse().map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-2.5 text-slate-600">
                        {m.recordedAt.slice(0, 10)}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">
                        {m.weightKg} kg
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {m.bodyFatPct ? `${m.bodyFatPct}%` : "--"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {m.waistCm ? `${m.waistCm} cm` : "--"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {m.chestCm ? `${m.chestCm} cm` : "--"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {m.hipsCm ? `${m.hipsCm} cm` : "--"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: TRANSFORMATION GALLERY */}
        {tab === "photos" && (
          <div className="space-y-6">
            {beforePhoto && afterPhoto && beforePhoto.id !== afterPhoto.id && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <h2 className="font-bold text-slate-900">
                  Before &amp; Latest Transformation Comparison
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {beforePhoto.phase} ({beforePhoto.takenAt.slice(0, 10)})
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={beforePhoto.photoUrl}
                      alt="Before transformation"
                      className="h-64 w-full object-cover rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {afterPhoto.phase} ({afterPhoto.takenAt.slice(0, 10)})
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={afterPhoto.photoUrl}
                      alt="Latest transformation"
                      className="h-64 w-full object-cover rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </section>
            )}

            <form
              onSubmit={submitPhoto}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
            >
              <h2 className="font-bold text-slate-900">
                Upload Transformation Photo
              </h2>
              <div className="grid sm:grid-cols-3 gap-3">
                <select
                  value={phase}
                  onChange={(e) => setPhase(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="BEFORE">Before</option>
                  <option value="PROGRESS">Progress</option>
                  <option value="AFTER">After</option>
                </select>
                <select
                  value={angle}
                  onChange={(e) => setAngle(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="FRONT">Front</option>
                  <option value="SIDE">Side</option>
                  <option value="BACK">Back</option>
                </select>
                <input
                  type="number"
                  step="0.1"
                  value={pWeight}
                  onChange={(e) => setPWeight(e.target.value)}
                  placeholder="Weight (kg)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 hover:border-emerald-500 cursor-pointer">
                  <Camera className="h-4 w-4 text-emerald-600" />
                  <span>{pFile ? pFile.name : "Choose Photo (JPG/PNG)"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => setPFile(e.target.files?.[0] ?? null)}
                  />
                </label>
                <input
                  type="text"
                  value={pNotes}
                  onChange={(e) => setPNotes(e.target.value)}
                  placeholder="Notes (e.g. Week 4 morning check-in)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingPhoto || !pFile}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                {savingPhoto && <Loader2 className="h-4 w-4 animate-spin" />}
                Upload Photo
              </button>
            </form>

            <div className="grid sm:grid-cols-3 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.photoUrl}
                    alt={`${photo.phase} ${photo.angle}`}
                    className="h-52 w-full object-cover"
                  />
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {photo.phase} • {photo.angle}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {photo.takenAt.slice(0, 10)}
                        {photo.weightKg ? ` • ${photo.weightKg} kg` : ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePhoto(photo.id)}
                      className="text-slate-400 hover:text-red-600 cursor-pointer"
                      title="Delete photo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
