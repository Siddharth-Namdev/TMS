import { History, LogOut, ShieldCheck, WalletCards } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AppShell({ children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded border border-emerald-200 bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-semibold text-zinc-950">Aegis Capital</p>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Transaction Management</p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium focus-ring ${
                  isActive ? "bg-emerald-600 text-white" : "text-zinc-700 hover:bg-zinc-100"
                }`
              }
            >
              <WalletCards className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink
              to="/history"
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-medium focus-ring ${
                  isActive ? "bg-emerald-600 text-white" : "text-zinc-700 hover:bg-zinc-100"
                }`
              }
            >
              <History className="h-4 w-4" />
              History
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-zinc-900">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-zinc-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 shadow-sm hover:bg-zinc-100 focus-ring"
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
