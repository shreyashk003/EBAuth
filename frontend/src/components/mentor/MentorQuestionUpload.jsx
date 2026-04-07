import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { DOMAINS } from "../../constants/portal";

const SAMPLE_CSV = `question,optionA,optionB,optionC,optionD,correctAnswer,type
What is 15 + 27?,40,42,43,41,B,aptitude
Which is a Java keyword?,class,define,module,struct,A,technical`;

export default function MentorQuestionUpload() {
  const [setTitle, setSetTitle] = useState("");
  const [domain, setDomain] = useState("");
  const [type, setType] = useState("aptitude");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [lastResult, setLastResult] = useState(null);
  const [sets, setSets] = useState([]);

  const loadSets = async () => {
    try {
      const res = await axiosInstance.get("/mentor/question-sets");
      setSets(res.data.sets || []);
    } catch {
      setSets([]);
    }
  };

  useEffect(() => {
    loadSets();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLastResult(null);
    if (!setTitle.trim()) {
      setError("Enter a name for this question set (e.g. Mock 1 – Aptitude).");
      return;
    }
    if (!file) {
      setError("Choose a CSV file.");
      return;
    }

    const fd = new FormData();
    fd.append("file", file);
    fd.append("setTitle", setTitle.trim());
    fd.append("type", type);
    if (domain) fd.append("domain", domain);

    setLoading(true);
    try {
      const res = await axiosInstance.post("/mentor/questions/upload", fd);
      setMessage(res.data.message || "Done");
      setLastResult(res.data);
      setFile(null);
      const input = document.getElementById("csv-file-input");
      if (input) input.value = "";
      loadSets();
    } catch (err) {
      const data = err.response?.data;
      setError(data?.message || "Upload failed.");
      if (data?.rowErrors?.length) {
        setLastResult({ rowErrors: data.rowErrors, imported: data.imported });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Upload questions (CSV)</h2>
        <p className="text-gray-400 text-sm mt-1">
          Each row is one multiple-choice question. Questions are stored in the database and can be used
          later for timed tests on the student side.
        </p>
      </div>

      <div className="bg-[#1e293b]/50 border border-[#334155] rounded-2xl p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
              Question set name
            </label>
            <input
              value={setTitle}
              onChange={(e) => setSetTitle(e.target.value)}
              placeholder="e.g. Mock Test 1 – Technical"
              className="w-full p-3 rounded-lg bg-[#0f172a] text-white border border-[#334155] focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
                Default type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full p-3 rounded-lg bg-[#0f172a] text-white border border-[#334155] focus:border-orange-500 outline-none"
              >
                <option value="aptitude">Aptitude</option>
                <option value="technical">Technical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
                Track (optional)
              </label>
              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full p-3 rounded-lg bg-[#0f172a] text-white border border-[#334155] focus:border-orange-500 outline-none"
              >
                <option value="">All tracks</option>
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 font-semibold mb-1">
              CSV file
            </label>
            <input
              id="csv-file-input"
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-orange-500 file:text-white file:font-semibold hover:file:bg-orange-600 cursor-pointer"
            />
          </div>

          {error && (
            <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          {message && (
            <div className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
              {message}
              {lastResult?.imported != null && (
                <span className="block mt-1 text-gray-300">
                  Imported {lastResult.imported} question{lastResult.imported === 1 ? "" : "s"}.
                  {lastResult.skippedRows > 0 &&
                    ` ${lastResult.skippedRows} row(s) skipped — see details below.`}
                </span>
              )}
            </div>
          )}

          {lastResult?.rowErrors?.length > 0 && (
            <div className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 max-h-40 overflow-y-auto font-mono">
              {lastResult.rowErrors.map((r, i) => (
                <div key={i}>
                  Line {r.line}: {r.error}
                </div>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 disabled:opacity-50 text-white px-8 py-2.5 rounded-lg font-bold shadow-[0_4px_15px_rgba(249,115,22,0.3)]"
          >
            {loading ? "Uploading…" : "Upload to database"}
          </button>
        </form>
      </div>

      <div className="bg-[#1e293b]/50 border border-[#334155] rounded-2xl p-6 space-y-3">
        <h3 className="text-lg font-semibold text-orange-400">CSV format</h3>
        <p className="text-gray-400 text-sm">
          Header row required. Columns: <span className="text-gray-300">question</span>,{" "}
          <span className="text-gray-300">optionA</span>, <span className="text-gray-300">optionB</span>,{" "}
          <span className="text-gray-300">optionC</span>, <span className="text-gray-300">optionD</span> (C/D
          optional if you only need 2–3 choices), <span className="text-gray-300">correctAnswer</span>{" "}
          (A–D or 1–4). Optional per row: <span className="text-gray-300">type</span> (aptitude or technical)
          overrides the default above.
        </p>
        <pre className="text-xs text-gray-300 bg-[#0f172a] border border-[#334155] rounded-lg p-4 overflow-x-auto whitespace-pre-wrap">
          {SAMPLE_CSV}
        </pre>
      </div>

      <div className="bg-[#1e293b]/50 border border-[#334155] rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white mb-3">Recent uploads</h3>
        {sets.length === 0 ? (
          <p className="text-gray-500 text-sm">No sets yet. Upload a CSV to create one.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {sets.map((s) => (
              <li
                key={s.setTitle}
                className="flex flex-wrap justify-between gap-2 border border-[#334155] rounded-lg px-3 py-2 bg-[#0f172a]/60"
              >
                <span className="text-gray-200 font-medium">{s.setTitle}</span>
                <span className="text-gray-500">
                  {s.count} Q · {s.type}
                  {s.domain ? ` · ${s.domain}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
