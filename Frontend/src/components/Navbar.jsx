import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const isStudent = user?.role === "student";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header
      className="sticky top-0 z-50 border-b h-17 border-slate-200/80 backdrop-blur-md bg-gradient-to-r f"
      style={{
        backgroundColor: "black",
      }}
    >
      <nav
        className="max-w-7xl mx-auto px-4"
        style={{
          backgroundColor: "black",
        }}
      >
        <div className="h-14 flex items-center justify-between pt-2">
          {/* Left: App name */}
          <a
            href="/"
            className="text-base font-semibold text-slate-900"
            style={{
              textDecoration: "none",
              fontSize: "x-large",
              fontWeight: "700",
              backgroundColor: "black",
              color: "white",
              // size: "30px",
              fontHeight: "50px",
            }}
          >
            Hostel Management
          </a>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {isStudent && (
                  <Link
                    to="/app/profile"
                    className="px-3 py-1 text-lg font-semibold rounded-lg border border-amber-300 text-amber-100 bg-transparent hover:bg-amber-100/10 transition-colors duration-200"
                    style={{ textDecoration: "none" }}
                  >
                    My Profile
                  </Link>
                )}
                <span className="text-white text-sm">
                  {user?.name || "User"} ({user?.role || "guest"})
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1 text-lg font-semibold rounded-lg border border-gray-300 text-gray-700 bg-white shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-colors duration-200"
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                to="/register"
                className="px-3 py-1 text-lg font-semibold rounded-lg border border-indigo-500 text-indigo-600 bg-white shadow-sm hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200"
                style={{ textDecoration: "none" }}
              >
                Sign up
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
export default Navbar;
