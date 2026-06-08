import { ArrowDownCircle, ArrowUpCircle, CreditCard, Loader2, Send, UserRound, WalletCards } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import AppShell from "../components/AppShell.jsx";
import FormError from "../components/FormError.jsx";
import TransactionModal from "../components/TransactionModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDateTime } from "../utils/format.js";

export default function Dashboard() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transactionType, setTransactionType] = useState(null);

  const loadAccounts = useCallback(async () => {
    setError(null);
    try {
      const response = await apiRequest("/accounts", { token });
      setAccounts(response.data || []);
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  return (
    <AppShell>
      <div className="space-y-8">
        <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Secure Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-white">
              Welcome, {user?.firstName} {user?.lastName}
            </h1>
            <p className="mt-2 text-sm text-zinc-500 dark:text-slate-400">
              {user?.email} | Mobile {user?.mobileNumber}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/accounts"
              className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
            >
              <CreditCard className="h-4 w-4" />
              Accounts
            </Link>
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus-ring"
            >
              <UserRound className="h-4 w-4" />
              Profile
            </Link>
          </div>
        </section>

        <FormError message={error?.message} validationErrors={error?.validationErrors} />

        <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-zinc-500 dark:text-slate-400">Active Accounts</p>
              <WalletCards className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
            </div>
            {loading ? (
              <div className="mt-4 flex items-center gap-3 text-sm text-zinc-500 dark:text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600 dark:text-emerald-300" />
                Loading accounts
              </div>
            ) : (
              <>
                <p className="mt-3 text-4xl font-semibold text-zinc-950 dark:text-white">{accounts.length}</p>
                <p className="mt-1 text-sm text-zinc-500 dark:text-slate-400">
                  {accounts.length === 1 ? "1 account on file" : `${accounts.length} accounts on file`}
                </p>
              </>
            )}
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Financial Operations</h2>
                <p className="text-sm text-zinc-500 dark:text-slate-400">
                  Transaction APIs run only after PIN confirmation.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ActionButton
                  disabled={!accounts.length}
                  icon={<ArrowDownCircle className="h-4 w-4" />}
                  label="Deposit"
                  onClick={() => setTransactionType("deposit")}
                />
                <ActionButton
                  disabled={!accounts.length}
                  icon={<ArrowUpCircle className="h-4 w-4" />}
                  label="Withdraw"
                  onClick={() => setTransactionType("withdraw")}
                />
                <ActionButton
                  disabled={!accounts.length}
                  icon={<Send className="h-4 w-4" />}
                  label="Transfer"
                  onClick={() => setTransactionType("transfer")}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Profile Snapshot</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-3">
            <ProfileStat
              label="Name"
              value={`${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Unavailable"}
            />
            <ProfileStat label="Email" value={user?.email || "Unavailable"} />
            <ProfileStat label="Member Since" value={formatDateTime(user?.createdAt)} />
          </dl>
        </section>
      </div>

      <TransactionModal
        open={Boolean(transactionType)}
        type={transactionType || "deposit"}
        accounts={accounts}
        token={token}
        onClose={() => setTransactionType(null)}
        onSuccess={loadAccounts}
      />
    </AppShell>
  );
}

function ActionButton({ icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
    >
      {icon}
      {label}
    </button>
  );
}

function ProfileStat({ label, value }) {
  return (
    <div className="rounded border border-zinc-200 bg-zinc-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-950">
      <dt className="text-xs font-semibold uppercase text-zinc-500 dark:text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-zinc-950 dark:text-white">{value}</dd>
    </div>
  );
}
