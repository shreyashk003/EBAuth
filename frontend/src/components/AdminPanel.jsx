import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axiosInstance.get("/admin");
        if (res.data.users) {
          setUsersList(res.data.users);
        }
      } catch (err) {
        console.error("Admin fetch error:", err);
      }
    };
    fetchUsers();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#0b1121] text-white font-sans flex flex-col">
      <header className="bg-[#1e293b]/70 backdrop-blur-md border-b border-[#334155] p-5 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
          Admin Control Panel
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">Logged in as: <span className="text-orange-400 font-semibold">{user?.name}</span></span>
          <button 
            onClick={handleLogout}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(249,115,22,0.4)]"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 p-8">
        <div className="bg-[#1e293b]/50 backdrop-blur-xl border border-[#334155] p-8 rounded-2xl shadow-2xl max-w-6xl mx-auto">
          <h2 className="text-3xl font-extrabold mb-6 text-white text-center md:text-left">Registered Students</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#334155] text-orange-400">
                  <th className="p-4 rounded-tl-lg bg-[#0f172a]">Name</th>
                  <th className="p-4 bg-[#0f172a]">Username</th>
                  <th className="p-4 bg-[#0f172a]">College</th>
                  <th className="p-4 bg-[#0f172a]">USN</th>
                  <th className="p-4 rounded-tr-lg bg-[#0f172a]">Domain</th>
                </tr>
              </thead>
              <tbody>
                {usersList.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-400">No students registered yet.</td>
                  </tr>
                ) : (
                  usersList.map((st, i) => (
                    <tr key={i} className="border-b border-[#334155] hover:bg-[#334155]/30 transition-colors">
                      <td className="p-4 text-gray-200 font-medium">{st.name}</td>
                      <td className="p-4 text-gray-400">{st.username}</td>
                      <td className="p-4 text-gray-400">{st.college || "-"}</td>
                      <td className="p-4 text-gray-400">{st.usn || "-"}</td>
                      <td className="p-4">
                        <span className="bg-[#0f172a] text-orange-400 py-1 px-3 rounded-full text-sm font-semibold border border-orange-500/30">
                          {st.domain || "N/A"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
