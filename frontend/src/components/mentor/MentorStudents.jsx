import { useCallback, useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { BATCH_OPTIONS, DOMAINS } from "../../constants/portal";

export default function MentorStudents() {
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [batchId, setBatchId] = useState(BATCH_OPTIONS[0].id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [students, setStudents] = useState([]);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const res = await axiosInstance.get("/mentor/roster", { params: { batchId, domain } });
      setStudents(res.data.students || []);
    } catch (e) {
      setStudents([]);
      setError(e.response?.data?.message || "Could not load roster.");
    } finally {
      setLoading(false);
    }
  }, [batchId, domain]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Students</h2>
        <p className="text-gray-400 text-sm mt-1">
          Filter by domain and internship batch to see everyone in that cohort.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
            Domain
          </label>
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#1e293b]/80 text-white border border-[#334155] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
          >
            {DOMAINS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
            Batch
          </label>
          <select
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#1e293b]/80 text-white border border-[#334155] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
          >
            {BATCH_OPTIONS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500" />
        </div>
      )}

      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.length === 0 ? (
            <p className="text-gray-400 col-span-full text-center py-12 border border-dashed border-[#334155] rounded-2xl">
              No students in this domain and batch. New registrations must pick the same domain and batch, or
              an admin can update profiles.
            </p>
          ) : (
            students.map((st) => (
              <div
                key={st.id}
                className="bg-[#1e293b]/50 border border-[#334155] p-6 rounded-xl hover:border-orange-500/40 transition-colors group"
              >
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors">
                  {st.name}
                </h3>
                <div className="space-y-2 text-sm">
                  <p className="flex justify-between gap-2">
                    <span className="text-gray-500">Username</span>
                    <span className="text-gray-300">{st.username}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-gray-500">USN</span>
                    <span className="text-gray-300">{st.usn || "—"}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-gray-500">Email</span>
                    <span className="text-gray-300 truncate max-w-[55%]" title={st.email}>
                      {st.email || "—"}
                    </span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-gray-500">College</span>
                    <span className="text-gray-300 truncate max-w-[55%]">{st.college || "—"}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-gray-500">Domain</span>
                    <span className="text-orange-400 font-semibold">{st.domain || "—"}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="text-gray-500">Batch</span>
                    <span className="text-gray-300">{st.batchId || "—"}</span>
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
