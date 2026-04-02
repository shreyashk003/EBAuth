import { useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [data, setData] = useState({
    username: "",
    password: "",
    role: "student",
  });

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
    setErrorMsg("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await axiosInstance.post("/login", data);
      // Execute context login
      login(res.data.user, res.data.token);
      
      // The ProtectedRoute/App logic handles redirection automatically now via the Navigate components,
      // but we can also manually navigate if we want a smoother fallback:
      if (res.data.user.role === "admin") navigate("/admin");
      else if (res.data.user.role === "mentor") navigate("/mentor");
      else navigate("/dashboard");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Login failed due to server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b1121] relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-[100px] opacity-20 animate-pulse" style={{ animationDelay: "2s" }}></div>

      <div className="bg-[#1e293b]/60 backdrop-blur-xl border border-[#334155] p-10 rounded-2xl w-full max-w-md shadow-[0_0_40px_rgba(0,0,0,0.5)] z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600 mb-2">Welcome Back</h2>
          <p className="text-gray-400 text-sm">Please enter your credentials to access your account.</p>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded mb-6 text-sm text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-gray-400 text-sm mb-1 ml-1">Username</label>
            <input
              name="username"
              placeholder="Enter username"
              onChange={handleChange}
              value={data.username}
              className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-1 ml-1">Password</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              onChange={handleChange}
              value={data.password}
              className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-1 ml-1">Account Type</label>
            <div className="relative">
              <select
                name="role"
                onChange={handleChange}
                value={data.role}
                className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all appearance-none cursor-pointer"
              >
                <option value="student">Student</option>
                <option value="mentor">Mentor</option>
                <option value="admin">Admin</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white p-3 rounded-lg font-bold shadow-[0_4px_15px_rgba(249,115,22,0.3)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-2 flex justify-center items-center h-12"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : "Secure Login"}
          </button>
        </form>

        <p className="text-gray-400 mt-6 text-sm text-center">
          Don't have an account?{" "}
          <Link to="/register" className="text-orange-400 hover:text-orange-300 font-semibold transition-colors">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}