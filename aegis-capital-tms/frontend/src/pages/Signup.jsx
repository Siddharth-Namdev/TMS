import { Loader2, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import FormError from "../components/FormError.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  mobileNumber: "",
  password: "",
  confirmPassword: ""
};

export default function Signup() {
  const navigate = useNavigate();
  const { signup, isAuthenticated } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError(null);
    if (form.password.length < 8) {
      setError({ message: "Password must be at least 8 characters." });
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError({ message: "Passwords do not match." });
      return;
    }
    if (!/^\d{10}$/.test(form.mobileNumber)) {
      setError({ message: "Mobile number must be exactly 10 digits." });
      return;
    }

    setSubmitting(true);
    try {
      await signup(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-zinc-50 px-4 py-8">
      <section className="w-full max-w-2xl rounded border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded border border-emerald-200 bg-emerald-50 text-emerald-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-zinc-950">Open Aegis Capital Access</h1>
            <p className="text-sm text-zinc-500">Register with verified profile details.</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <FormError message={error?.message} validationErrors={error?.validationErrors} />

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">First Name</span>
              <input
                value={form.firstName}
                onChange={(event) => update("firstName", event.target.value)}
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Last Name</span>
              <input
                value={form.lastName}
                onChange={(event) => update("lastName", event.target.value)}
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Mobile Number</span>
              <input
                inputMode="numeric"
                value={form.mobileNumber}
                maxLength={10}
                onChange={(event) => update("mobileNumber", event.target.value.replace(/\D/g, "").slice(0, 10))}
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
                required
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
                required
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-zinc-700">Confirm Password</span>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(event) => update("confirmPassword", event.target.value)}
                className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
                required
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 focus-ring"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-600">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}
