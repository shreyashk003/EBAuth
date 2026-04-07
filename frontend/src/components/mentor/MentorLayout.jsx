import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const linkClass = ({ isActive }) =>
  `px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
    isActive
      ? "bg-orange-500 text-white shadow-[0_0_20px_rgba(249,115,22,0.35)]"
      : "text-gray-300 hover:text-white hover:bg-[#334155]/60"
  }`;

export default function MentorLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#0b1121] text-white font-sans flex flex-col">
      <header className="bg-[#1e293b]/70 backdrop-blur-md border-b border-[#334155] px-5 py-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between shadow-md">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
            CSR Mentor Portal
          </h1>
        </div>
        <nav className="flex flex-wrap items-center gap-2">
          <NavLink to="/mentor/students" className={linkClass}>
            Students
          </NavLink>
          <NavLink to="/mentor/attendance" className={linkClass}>
            Attendance
          </NavLink>
          <NavLink to="/mentor/results" className={linkClass}>
            Results
          </NavLink>
          <NavLink to="/mentor/questions" className={linkClass}>
            Upload questions
          </NavLink>
        </nav>
        <div className="flex items-center gap-4 md:ml-4">
          <span className="text-gray-300 text-sm">
            <span className="text-orange-400 font-semibold">{user?.name}</span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(249,115,22,0.4)] text-sm font-semibold"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
