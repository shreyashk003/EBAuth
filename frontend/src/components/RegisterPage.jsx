import { useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { Link, useNavigate } from "react-router-dom";
import { BATCH_OPTIONS, DOMAINS } from "../constants/portal";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    college: "",
    usn: "",
    username: "",
    password: "",
    email: "",
    domain: DOMAINS[0],
    batchId: BATCH_OPTIONS[0].id,
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axiosInstance.post("/register", form);
      setSuccessMsg(res.data.message);
      
      // Delay navigation to let user see success message
      setTimeout(() => {
        navigate("/");
      }, 1500);

    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0b1121] relative overflow-hidden py-10">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-orange-500 rounded-full mix-blend-multiply filter blur-[120px] opacity-10 animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500 rounded-full mix-blend-multiply filter blur-[120px] opacity-10 animate-pulse" style={{ animationDelay: "1.5s" }}></div>

      <div className="bg-[#1e293b]/60 backdrop-blur-xl border border-[#334155] p-10 rounded-2xl w-full max-w-lg shadow-[0_0_40px_rgba(0,0,0,0.5)] z-10 mx-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600 mb-2">Create Account</h2>
          <p className="text-gray-400 text-sm">Join the platform to access your student dashboard.</p>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded mb-6 text-sm text-center">
            {errorMsg}
          </div>
        )}
        
        {successMsg && (
          <div className="bg-green-500/10 border border-green-500/50 text-green-500 p-3 rounded mb-6 text-sm text-center font-medium shadow-[0_0_15px_rgba(34,197,94,0.2)]">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">Full Name</label>
              <input
                name="name"
                placeholder="John Doe"
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
                required
              />
            </div>
            <div>
              <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">Username</label>
              <input
                name="username"
                placeholder="johndoe123"
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">College</label>
              <input
                name="college"
                placeholder="University Name"
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
                required
              />
            </div>
            <div>
              <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">USN</label>
              <input
                name="usn"
                placeholder="e.g. 1AB23CD456"
                onChange={handleChange}
                className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create a strong password"
              onChange={handleChange}
              className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">Email (optional)</label>
            <input
              type="email"
              name="email"
              placeholder="you@college.edu"
              onChange={handleChange}
              value={form.email}
              className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all placeholder-gray-600"
            />
          </div>

          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">Internship batch (4 months)</label>
            <div className="relative">
              <select
                name="batchId"
                onChange={handleChange}
                value={form.batchId}
                className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all appearance-none cursor-pointer"
              >
                {BATCH_OPTIONS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider font-semibold mb-1 ml-1">Domain</label>
            <div className="relative">
              <select
                name="domain"
                onChange={handleChange}
                value={form.domain}
                className="w-full p-3 rounded-lg bg-[#0f172a]/80 text-white border border-[#334155] focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition-all appearance-none cursor-pointer"
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || successMsg}
            className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white p-3 rounded-lg font-bold shadow-[0_4px_15px_rgba(249,115,22,0.3)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-4 flex justify-center items-center h-12"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : "Complete Registration"}
          </button>
        </form>

        <p className="text-gray-400 mt-8 text-sm text-center">
          Already have an account?{" "}
          <Link to="/" className="text-orange-400 hover:text-orange-300 font-semibold transition-colors">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}