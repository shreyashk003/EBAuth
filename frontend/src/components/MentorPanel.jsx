import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function MentorPanel() {
  const { user, logout } = useAuth();
  const [students, setStudents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await axiosInstance.get("/mentor");
        if (res.data.students) {
          setStudents(res.data.students);
        }
      } catch (err) {
        console.error("Mentor fetch error:", err);
      }
    };
    fetchStudents();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#0b1121] text-white font-sans flex flex-col">
      <header className="bg-[#1e293b]/70 backdrop-blur-md border-b border-[#334155] p-5 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
          Mentor Dashboard
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">Mentoring as: <span className="text-orange-400 font-semibold">{user?.name}</span></span>
          <button 
            onClick={handleLogout}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(249,115,22,0.4)]"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 p-8">
        <div className="bg-[#1e293b]/50 backdrop-blur-xl border border-[#334155] p-8 rounded-2xl shadow-2xl max-w-5xl mx-auto">
          <h2 className="text-3xl font-extrabold mb-8 text-white">Your Students Overview</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.length === 0 ? (
              <p className="text-gray-400 col-span-full">No students available to display.</p>
            ) : (
              students.map((st, i) => (
                <div key={i} className="bg-[#0f172a] p-6 rounded-xl border border-[#334155] hover:border-orange-500/50 transition-colors duration-300 group">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">{st.name}</h3>
                  <div className="space-y-2 mt-4 text-sm">
                    <p className="flex justify-between"><span className="text-gray-500">Username</span> <span className="text-gray-300">{st.username}</span></p>
                    <p className="flex justify-between"><span className="text-gray-500">College</span> <span className="text-gray-300">{st.college || "N/A"}</span></p>
                    <p className="flex justify-between"><span className="text-gray-500">Domain</span> <span className="text-orange-400 font-semibold">{st.domain || "N/A"}</span></p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
