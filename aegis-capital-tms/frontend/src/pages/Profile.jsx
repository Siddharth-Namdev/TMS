import { Loader2, Save, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import AppShell from "../components/AppShell.jsx";
import FormError from "../components/FormError.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDateTime } from "../utils/format.js";

const emptyForm = {
  firstName: "",
  lastName: "",
  mobileNumber: ""
};

export default function Profile() {
  const { token, user, updateProfile } = useAuth();
  const [profile, setProfile] = useState(user);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setError(null);
      try {
        const response = await apiRequest("/users/me", { token });
        if (active) {
          applyProfile(response.data);
        }
      } catch (err) {
        if (active) {
          setError({ message: err.message, validationErrors: err.validationErrors });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [token]);

  function applyProfile(nextProfile) {
    setProfile(nextProfile);
    setForm({
      firstName: nextProfile?.firstName || "",
      lastName: nextProfile?.lastName || "",
      mobileNumber: nextProfile?.mobileNumber || ""
    });
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError({ message: "First name and last name are required." });
      return;
    }
    if (!/^\d{10}$/.test(form.mobileNumber)) {
      setError({ message: "Mobile number must be exactly 10 digits." });
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        mobileNumber: form.mobileNumber
      });
      applyProfile(updated);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <section>
          <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Profile</p>
          <h1 className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">User Profile</h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-slate-400">
            Email and linked accounts are read-only. Only name and mobile number can be updated.
          </p>
        </section>

        <FormError message={error?.message} validationErrors={error?.validationErrors} />
        {success && (
          <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            {success}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-3 py-8 text-sm text-zinc-500 dark:text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600 dark:text-emerald-300" />
            Loading profile
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4 dark:border-slate-700">
                <div className="grid h-10 w-10 place-items-center rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <UserRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-zinc-950 dark:text-white">Editable Details</h2>
                  <p className="text-sm text-zinc-500 dark:text-slate-400">Member since {formatDateTime(profile?.createdAt)}</p>
                </div>
              </div>

              <form onSubmit={submit} className="space-y-4 p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">First Name</span>
                    <input
                      value={form.firstName}
                      onChange={(event) => update("firstName", event.target.value)}
                      className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
                      required
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Last Name</span>
                    <input
                      value={form.lastName}
                      onChange={(event) => update("lastName", event.target.value)}
                      className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
                      required
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Email</span>
                    <input
                      value={profile?.email || ""}
                      disabled
                      className="mt-1 w-full rounded border border-zinc-300 bg-zinc-100 px-3 py-2 text-zinc-500 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Mobile Number</span>
                    <input
                      inputMode="numeric"
                      maxLength={10}
                      value={form.mobileNumber}
                      onChange={(event) => update("mobileNumber", event.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
                      required
                    />
                  </label>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 focus-ring"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Save Profile
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="border-b border-zinc-200 px-5 py-4 dark:border-slate-700">
                <h2 className="font-semibold text-zinc-950 dark:text-white">Linked Accounts</h2>
                <p className="text-sm text-zinc-500 dark:text-slate-400">Read-only account summary.</p>
              </div>
              <div className="space-y-3 p-5">
                {(profile?.accounts || []).length === 0 ? (
                  <p className="rounded border border-dashed border-zinc-300 bg-zinc-50 px-3 py-6 text-center text-sm text-zinc-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400">
                    No accounts linked yet.
                  </p>
                ) : (
                  profile.accounts.map((account) => (
                    <article
                      key={account.id}
                      className="rounded border border-zinc-200 bg-zinc-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-950"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-sm font-semibold text-zinc-950 dark:text-white">
                            {account.accountNumber}
                          </p>
                          <p className="mt-1 text-xs text-zinc-500 dark:text-slate-400">{account.accountType}</p>
                        </div>
                        <span className="rounded bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
                          {account.status}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-zinc-500 dark:text-slate-400">
                        Created {formatDateTime(account.createdAt)}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
