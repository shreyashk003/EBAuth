import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { BATCH_OPTIONS, DOMAINS } from "../constants/portal";

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [editStudent, setEditStudent] = useState(null);
  const [editForm, setEditForm] = useState({ batchId: "", domain: "", email: "" });
  const [saving, setSaving] = useState(false);
  const [mockForm, setMockForm] = useState({
    userId: "",
    mockIndex: 1,
    technicalScore: "",
    communicationScore: "",
    totalScore: "",
    feedback: "",
    interviewerName: "",
  });
  const [mockMsg, setMockMsg] = useState("");
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      const res = await axiosInstance.get("/admin");
      if (res.data.users) setUsersList(res.data.users);
    } catch (err) {
      console.error("Admin fetch error:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const openEdit = (st) => {
    setEditStudent(st);
    setEditForm({
      batchId: st.batchId || BATCH_OPTIONS[0].id,
      domain: DOMAINS.includes(st.domain) ? st.domain : DOMAINS[0],
      email: st.email || "",
    });
  };

  const saveEdit = async () => {
    if (!editStudent?._id) return;
    setSaving(true);
    try {
      await axiosInstance.patch(`/admin/students/${editStudent._id}`, {
        batchId: editForm.batchId,
        domain: editForm.domain,
        email: editForm.email,
      });
      setEditStudent(null);
      await fetchUsers();
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const saveMock = async (e) => {
    e.preventDefault();
    setMockMsg("");
    if (!mockForm.userId) {
      setMockMsg("Pick a student.");
      return;
    }
    try {
      await axiosInstance.post("/admin/mock-result", {
        userId: mockForm.userId,
        mockIndex: Number(mockForm.mockIndex),
        technicalScore: Number(mockForm.technicalScore),
        communicationScore: Number(mockForm.communicationScore),
        totalScore:
          mockForm.totalScore === "" || mockForm.totalScore == null
            ? undefined
            : Number(mockForm.totalScore),
        feedback: mockForm.feedback,
        interviewerName: mockForm.interviewerName,
      });
      setMockMsg("Mock result saved.");
    } catch (err) {
      setMockMsg(err.response?.data?.message || "Could not save.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1121] text-white font-sans flex flex-col">
      <header className="bg-[#1e293b]/70 backdrop-blur-md border-b border-[#334155] p-5 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
          Admin Control Panel
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">
            Logged in as: <span className="text-orange-400 font-semibold">{user?.name}</span>
          </span>
          <button
            onClick={handleLogout}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(249,115,22,0.4)]"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 space-y-8">
        <div className="bg-[#1e293b]/50 backdrop-blur-xl border border-[#334155] p-8 rounded-2xl shadow-2xl max-w-6xl mx-auto">
          <h2 className="text-3xl font-extrabold mb-6 text-white text-center md:text-left">Registered Students</h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#334155] text-orange-400">
                  <th className="p-3 rounded-tl-lg bg-[#0f172a]">Name</th>
                  <th className="p-3 bg-[#0f172a]">Username</th>
                  <th className="p-3 bg-[#0f172a]">USN</th>
                  <th className="p-3 bg-[#0f172a]">Email</th>
                  <th className="p-3 bg-[#0f172a]">Batch</th>
                  <th className="p-3 bg-[#0f172a]">Domain</th>
                  <th className="p-3 rounded-tr-lg bg-[#0f172a]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-gray-400">
                      No students registered yet.
                    </td>
                  </tr>
                ) : (
                  usersList.map((st) => (
                    <tr key={st._id} className="border-b border-[#334155] hover:bg-[#334155]/30 transition-colors">
                      <td className="p-3 text-gray-200 font-medium">{st.name}</td>
                      <td className="p-3 text-gray-400">{st.username}</td>
                      <td className="p-3 text-gray-400 font-mono text-xs">{st.usn || "—"}</td>
                      <td className="p-3 text-gray-400 max-w-[140px] truncate" title={st.email}>
                        {st.email || "—"}
                      </td>
                      <td className="p-3 text-gray-400">{st.batchId || "—"}</td>
                      <td className="p-3">
                        <span className="bg-[#0f172a] text-orange-400 py-1 px-3 rounded-full text-xs font-semibold border border-orange-500/30">
                          {st.domain || "N/A"}
                        </span>
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => openEdit(st)}
                          className="text-orange-400 hover:text-orange-300 font-semibold text-xs"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#1e293b]/50 backdrop-blur-xl border border-[#334155] p-8 rounded-2xl shadow-2xl max-w-6xl mx-auto">
          <h2 className="text-xl font-bold text-white mb-2">Record mock interview result</h2>
          <p className="text-gray-400 text-sm mb-4">
            Mentors view these under Results. Leave total blank to use technical + communication.
          </p>
          <form onSubmit={saveMock} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Student</label>
              <select
                value={mockForm.userId}
                onChange={(e) => setMockForm((f) => ({ ...f, userId: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#0f172a] border border-[#334155] text-white focus:border-orange-500 outline-none"
              >
                <option value="">Select student</option>
                {usersList.map((st) => (
                  <option key={st._id} value={st._id}>
                    {st.name} ({st.usn || st.username})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Mock #</label>
              <input
                type="number"
                min={1}
                value={mockForm.mockIndex}
                onChange={(e) => setMockForm((f) => ({ ...f, mockIndex: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#0f172a] border border-[#334155] text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Interviewer</label>
              <input
                value={mockForm.interviewerName}
                onChange={(e) => setMockForm((f) => ({ ...f, interviewerName: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#0f172a] border border-[#334155] text-white"
                placeholder="Name"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Technical</label>
              <input
                type="number"
                value={mockForm.technicalScore}
                onChange={(e) => setMockForm((f) => ({ ...f, technicalScore: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#0f172a] border border-[#334155] text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Communication</label>
              <input
                type="number"
                value={mockForm.communicationScore}
                onChange={(e) => setMockForm((f) => ({ ...f, communicationScore: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#0f172a] border border-[#334155] text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Total (optional)</label>
              <input
                type="number"
                value={mockForm.totalScore}
                onChange={(e) => setMockForm((f) => ({ ...f, totalScore: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#0f172a] border border-[#334155] text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Feedback</label>
              <textarea
                rows={3}
                value={mockForm.feedback}
                onChange={(e) => setMockForm((f) => ({ ...f, feedback: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#0f172a] border border-[#334155] text-white"
              />
            </div>
            {mockMsg && (
              <div className="md:col-span-2 text-sm text-gray-300 bg-[#0f172a] border border-[#334155] rounded-lg px-3 py-2">
                {mockMsg}
              </div>
            )}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold"
              >
                Save mock result
              </button>
            </div>
          </form>
        </div>
      </main>

      {editStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#0f172a] border border-[#334155] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Edit student</h3>
            <p className="text-sm text-gray-400">{editStudent.name}</p>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Batch</label>
              <select
                value={editForm.batchId}
                onChange={(e) => setEditForm((f) => ({ ...f, batchId: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#1e293b] border border-[#334155] text-white"
              >
                {BATCH_OPTIONS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Domain</label>
              <select
                value={editForm.domain}
                onChange={(e) => setEditForm((f) => ({ ...f, domain: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#1e293b] border border-[#334155] text-white"
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 uppercase font-semibold mb-1">Email</label>
              <input
                value={editForm.email}
                onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full p-3 rounded-lg bg-[#1e293b] border border-[#334155] text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditStudent(null)}
                className="px-4 py-2 rounded-lg border border-[#334155] text-gray-300 hover:bg-[#334155]/40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={saveEdit}
                className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
