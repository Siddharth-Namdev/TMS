import { CreditCard, History, LayoutDashboard, LogOut, Moon, ShieldCheck, Sun, UserRound } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";

export default function AppShell({ children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-slate-950 dark:text-white">
      <header className="border-b border-zinc-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-semibold text-zinc-950 dark:text-white">Aegis Capital</p>
              <p className="text-xs font-medium uppercase text-zinc-500 dark:text-slate-400">Transaction Management</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium focus-ring ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`
              }
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink
              to="/accounts"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium focus-ring ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`
              }
            >
              <CreditCard className="h-4 w-4" />
              Accounts
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium focus-ring ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`
              }
            >
              <UserRound className="h-4 w-4" />
              Profile
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium focus-ring ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "text-zinc-700 hover:bg-zinc-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`
              }
            >
              <History className="h-4 w-4" />
              History
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-zinc-500 dark:text-slate-400">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 shadow-sm hover:bg-zinc-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              Toggle Dark Mode
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 shadow-sm hover:bg-zinc-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
