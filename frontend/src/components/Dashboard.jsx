import { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get("/dashboard");
        setData(res.data.data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#0b1121] text-white font-sans flex flex-col">
      {/* Header */}
      <header className="bg-[#1e293b]/70 backdrop-blur-md border-b border-[#334155] p-5 flex justify-between items-center shadow-md">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
          Student Dashboard
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">Welcome, <span className="text-orange-400 font-semibold">{user?.name}</span></span>
          <button 
            onClick={handleLogout}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(249,115,22,0.4)]"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-8 grid place-items-center">
        <div className="bg-[#1e293b]/50 backdrop-blur-xl border border-[#334155] p-10 rounded-2xl shadow-2xl max-w-2xl w-full text-center hover:shadow-[0_0_30px_rgba(249,115,22,0.15)] transition-shadow duration-500">
          <h2 className="text-4xl font-extrabold text-white mb-4">Hello {user?.name}!</h2>
          <p className="text-xl text-gray-400 mb-8">{data || "Loading your learning dashboard..."}</p>
          
          <div className="grid grid-cols-2 gap-6 mt-8">
            <div className="bg-[#0f172a] p-6 rounded-xl border border-[#334155]">
              <h3 className="text-orange-400 font-bold mb-2">Role</h3>
              <p className="text-gray-300 capitalize">{user?.role}</p>
            </div>
            <div className="bg-[#0f172a] p-6 rounded-xl border border-[#334155]">
              <h3 className="text-orange-400 font-bold mb-2">Domain</h3>
              <p className="text-gray-300">{user?.domain || "N/A"}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
