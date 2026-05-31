import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-zinc-50">
        <div className="flex items-center gap-3 rounded border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
          Loading secure session
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
