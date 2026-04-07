import { useEffect, useMemo, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export default function MentorResults() {
  const [q, setQ] = useState("");
  const debounced = useDebounced(q, 350);
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!debounced.trim()) {
        setStudents([]);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const res = await axiosInstance.get("/mentor/students/search", { params: { q: debounced } });
        if (!cancelled) setStudents(res.data.students || []);
      } catch (e) {
        if (!cancelled) {
          setStudents([]);
          setError(e.response?.data?.message || "Search failed.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  const openDetail = async (id) => {
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await axiosInstance.get(`/mentor/students/${id}/results`);
      setDetail(res.data);
    } catch (e) {
      setDetail(null);
      setError(e.response?.data?.message || "Could not load results.");
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => setDetail(null);

  const title = useMemo(() => "Results & mock interviews", []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <p className="text-gray-400 text-sm mt-1">
          Search by student name, USN, username, or email. Open a row to see mock-wise scores and overall
          summary.
        </p>
      </div>

      <div className="bg-[#1e293b]/50 backdrop-blur-xl border border-[#334155] rounded-2xl p-6 space-y-4">
        <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold">
          Search
        </label>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Name, student ID (USN), username, or email…"
          className="w-full p-3 rounded-lg bg-[#0f172a] text-white border border-[#334155] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none placeholder-gray-600"
        />

        {error && (
          <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-xl border border-[#334155] min-h-[120px]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-[#0f172a] text-orange-400">
                <th className="p-3 font-semibold">Student ID</th>
                <th className="p-3 font-semibold">Name</th>
                <th className="p-3 font-semibold">Batch</th>
                <th className="p-3 font-semibold">Domain</th>
                <th className="p-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    Searching…
                  </td>
                </tr>
              )}
              {!loading && !debounced.trim() && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    Type to search students.
                  </td>
                </tr>
              )}
              {!loading && debounced.trim() && students.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500">
                    No matches.
                  </td>
                </tr>
              )}
              {!loading &&
                students.map((s) => (
                  <tr key={s.id} className="border-t border-[#334155] hover:bg-[#334155]/20">
                    <td className="p-3 text-gray-300 font-mono text-xs">{s.usn || s.id.slice(-8)}</td>
                    <td className="p-3 text-gray-200 font-medium">{s.name}</td>
                    <td className="p-3 text-gray-400">{s.batchId || "—"}</td>
                    <td className="p-3 text-orange-400/90">{s.domain || "—"}</td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(s.id)}
                        className="text-sm font-semibold text-orange-400 hover:text-orange-300"
                      >
                        View result
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {(detail || detailLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#0f172a] border border-[#334155] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 flex justify-between items-center px-6 py-4 border-b border-[#334155] bg-[#0f172a]">
              <h3 className="text-lg font-bold text-white">Result detail</h3>
              <button
                type="button"
                onClick={closeDetail}
                className="text-gray-400 hover:text-white text-xl leading-none px-2"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="p-6 space-y-4">
              {detailLoading && (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-orange-500" />
                </div>
              )}
              {!detailLoading && detail && (
                <>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-gray-500">Name</div>
                    <div className="text-gray-200 font-medium">{detail.student.name}</div>
                    <div className="text-gray-500">Student ID (USN)</div>
                    <div className="text-gray-300">{detail.student.usn || "—"}</div>
                    <div className="text-gray-500">Batch</div>
                    <div className="text-gray-300">{detail.student.batchId || "—"}</div>
                    <div className="text-gray-500">Domain</div>
                    <div className="text-orange-400">{detail.student.domain || "—"}</div>
                    <div className="text-gray-500">Email</div>
                    <div className="text-gray-300">{detail.student.email || "—"}</div>
                  </div>

                  {detail.mocks.length === 0 && (
                    <p className="text-gray-500 text-sm">No mock results recorded yet.</p>
                  )}

                  {detail.mocks.map((m) => (
                    <div
                      key={m.mockIndex}
                      className="border border-[#334155] rounded-xl p-4 bg-[#1e293b]/40 space-y-2"
                    >
                      <div className="font-bold text-orange-400">{m.label}</div>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <div className="text-gray-500 text-xs">Technical</div>
                          <div className="text-white font-semibold">{m.technicalScore}</div>
                        </div>
                        <div>
                          <div className="text-gray-500 text-xs">Communication</div>
                          <div className="text-white font-semibold">{m.communicationScore}</div>
                        </div>
                        <div>
                          <div className="text-gray-500 text-xs">Total</div>
                          <div className="text-white font-semibold">{m.totalScore}</div>
                        </div>
                      </div>
                      {m.interviewerName && (
                        <p className="text-xs text-gray-500">Interviewer: {m.interviewerName}</p>
                      )}
                      <p className="text-sm text-gray-300 whitespace-pre-wrap">
                        <span className="text-gray-500">Feedback: </span>
                        {m.feedback || "—"}
                      </p>
                    </div>
                  ))}

                  {detail.overall && (
                    <div className="border border-orange-500/40 rounded-xl p-4 bg-orange-500/5 space-y-2">
                      <div className="font-bold text-orange-400">Overall</div>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <div className="text-gray-500 text-xs">Technical (avg)</div>
                          <div className="text-white font-semibold">{detail.overall.technicalScore}</div>
                        </div>
                        <div>
                          <div className="text-gray-500 text-xs">Communication (avg)</div>
                          <div className="text-white font-semibold">{detail.overall.communicationScore}</div>
                        </div>
                        <div>
                          <div className="text-gray-500 text-xs">Total (avg)</div>
                          <div className="text-white font-semibold">{detail.overall.totalScore}</div>
                        </div>
                      </div>
                      <p className="text-sm text-gray-300 whitespace-pre-wrap">
                        <span className="text-gray-500">Combined feedback: </span>
                        {detail.overall.feedback}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
