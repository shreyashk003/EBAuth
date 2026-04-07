import { useCallback, useEffect, useMemo, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { BATCH_OPTIONS, DOMAINS } from "../../constants/portal";

function localDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function MentorAttendance() {
  const today = useMemo(() => localDateKey(), []);
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [batchId, setBatchId] = useState(BATCH_OPTIONS[0].id);
  const [date, setDate] = useState(today);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [payload, setPayload] = useState(null);
  const [localStatus, setLocalStatus] = useState({});
  const [editPast, setEditPast] = useState(false);

  const isToday = date === today;
  const editMode = isToday || editPast;

  const load = useCallback(async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await axiosInstance.get("/mentor/attendance", {
        params: { batchId, domain, date },
      });
      setPayload(res.data);
      const next = {};
      for (const r of res.data.rows || []) {
        next[r.id] = r.status ?? "present";
      }
      setLocalStatus(next);
      if (date !== today) setEditPast(false);
    } catch (err) {
      setPayload(null);
      setError(err.response?.data?.message || "Could not load attendance.");
    } finally {
      setLoading(false);
    }
  }, [batchId, domain, date, today]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = (id, status) => {
    setLocalStatus((prev) => ({ ...prev, [id]: status }));
  };

  const handleSave = async () => {
    if (!payload?.rows?.length) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const entries = payload.rows.map((r) => ({
        userId: r.id,
        status: localStatus[r.id] || "absent",
      }));
      await axiosInstance.put("/mentor/attendance", {
        batchId,
        domain,
        date,
        entries,
      });
      setSuccess("Attendance saved.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const summary = payload
    ? {
        total: payload.totalStudents,
        present: payload.present,
        absent: payload.absent,
        unmarked: payload.unmarked,
      }
    : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Attendance</h2>
        <p className="text-gray-400 text-sm mt-1">
          Select domain, batch, and date. Today&apos;s session is for taking attendance; past dates show
          totals and can be corrected with Edit.
        </p>
      </div>

      <div className="bg-[#1e293b]/50 backdrop-blur-xl border border-[#334155] rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
              Domain
            </label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#0f172a] text-white border border-[#334155] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
              Batch
            </label>
            <select
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#0f172a] text-white border border-[#334155] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            >
              {BATCH_OPTIONS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label} (4 mo)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full p-3 rounded-lg bg-[#0f172a] text-white border border-[#334155] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none [color-scheme:dark]"
            />
          </div>
        </div>

        {error && (
          <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        {success && (
          <div className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
            {success}
          </div>
        )}

        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Students in cohort", value: summary.total, accent: "text-white" },
              { label: "Present", value: summary.present, accent: "text-emerald-400" },
              { label: "Absent", value: summary.absent, accent: "text-rose-400" },
              { label: "Unmarked", value: summary.unmarked, accent: "text-amber-400" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-[#0f172a] border border-[#334155] rounded-xl px-4 py-3 text-center"
              >
                <div className={`text-2xl font-bold ${s.accent}`}>{s.value}</div>
                <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-orange-400">
            {isToday ? "Take attendance" : "Attendance for selected date"}
          </h3>
          {!isToday && (
            <button
              type="button"
              onClick={() => setEditPast((v) => !v)}
              className="text-sm font-semibold px-4 py-2 rounded-lg border border-orange-500/50 text-orange-400 hover:bg-orange-500/10 transition-colors"
            >
              {editPast ? "Close edit" : "Edit this date"}
            </button>
          )}
        </div>

        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-orange-500" />
          </div>
        )}

        {!loading && payload && (
          <>
            {payload.rows.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No students for this domain and batch. Ask admin to assign batch and domain on student
                profiles.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#334155]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-[#0f172a] text-orange-400">
                      <th className="p-3 font-semibold">Student</th>
                      <th className="p-3 font-semibold">ID (USN)</th>
                      <th className="p-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payload.rows.map((r) => (
                      <tr key={r.id} className="border-t border-[#334155] hover:bg-[#334155]/20">
                        <td className="p-3 text-gray-200 font-medium">{r.name}</td>
                        <td className="p-3 text-gray-400">{r.usn || "—"}</td>
                        <td className="p-3">
                          {editMode ? (
                            <div className="flex flex-wrap gap-4">
                              <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={`st-${r.id}`}
                                  checked={localStatus[r.id] === "present"}
                                  onChange={() => setStatus(r.id, "present")}
                                  className="accent-orange-500 w-4 h-4"
                                />
                                <span className="text-emerald-400">Present</span>
                              </label>
                              <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                  type="radio"
                                  name={`st-${r.id}`}
                                  checked={localStatus[r.id] === "absent"}
                                  onChange={() => setStatus(r.id, "absent")}
                                  className="accent-orange-500 w-4 h-4"
                                />
                                <span className="text-rose-400">Absent</span>
                              </label>
                            </div>
                          ) : (
                            <span
                              className={
                                r.status === "present"
                                  ? "text-emerald-400 font-semibold"
                                  : r.status === "absent"
                                    ? "text-rose-400 font-semibold"
                                    : "text-amber-400"
                              }
                            >
                              {r.status === "present"
                                ? "Present"
                                : r.status === "absent"
                                  ? "Absent"
                                  : "Unmarked"}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {editMode && payload.rows.length > 0 && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg font-bold shadow-[0_4px_15px_rgba(249,115,22,0.3)]"
                >
                  {saving ? "Saving…" : "Save attendance"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
