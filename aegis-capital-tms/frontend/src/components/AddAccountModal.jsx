import { Loader2, X } from "lucide-react";
import { useState } from "react";
import { apiRequest } from "../api/client.js";
import FormError from "./FormError.jsx";

const initialState = {
  accountNumber: "",
  accountType: "SAVINGS",
  transactionPin: "",
  confirmTransactionPin: ""
};

export default function AddAccountModal({ open, onClose, onCreated, token }) {
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  if (!open) {
    return null;
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    if (!/^\d{10}$/.test(form.accountNumber)) {
      setError({ message: "Account number must be exactly 10 digits." });
      return;
    }
    if (!/^\d{4}$/.test(form.transactionPin) || form.transactionPin !== form.confirmTransactionPin) {
      setError({ message: "Enter a matching 4 digit transaction PIN." });
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/accounts", {
        method: "POST",
        token,
        body: form
      });
      setForm(initialState);
      onCreated();
      onClose();
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/50 px-4 py-8">
      <div className="w-full max-w-md rounded-lg border border-zinc-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-slate-700">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Create Bank Account</h2>
            <p className="text-sm text-zinc-500 dark:text-slate-400">Opening balance is credited automatically.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account form"
            title="Close"
            className="rounded p-2 text-zinc-500 hover:bg-zinc-100 dark:text-slate-400 dark:hover:bg-slate-800 focus-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
          <FormError message={error?.message} validationErrors={error?.validationErrors} />

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Account Number</span>
            <input
              inputMode="numeric"
              maxLength={10}
              value={form.accountNumber}
              onChange={(event) => update("accountNumber", event.target.value.replace(/\D/g, "").slice(0, 10))}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
              placeholder="10 digit account number"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Account Type</span>
            <select
              value={form.accountType}
              onChange={(event) => update("accountType", event.target.value)}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
            >
              <option value="SAVINGS">Savings</option>
              <option value="CURRENT">Current</option>
            </select>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">4 Digit Transaction PIN</span>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={form.transactionPin}
              onChange={(event) => update("transactionPin", event.target.value.replace(/\D/g, "").slice(0, 4))}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Confirm PIN</span>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={form.confirmTransactionPin}
              onChange={(event) => update("confirmTransactionPin", event.target.value.replace(/\D/g, "").slice(0, 4))}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
              required
            />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-ring"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 focus-ring"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
