import {
  ArrowDownCircle,
  ArrowUpCircle,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Plus,
  RefreshCw,
  Send,
  User,
  WalletCards,
  X
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import AddAccountModal from "../components/AddAccountModal.jsx";
import AppShell from "../components/AppShell.jsx";
import FormError from "../components/FormError.jsx";
import TransactionModal from "../components/TransactionModal.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDateTime, formatMoney } from "../utils/format.js";

export default function Dashboard() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [revealedBalances, setRevealedBalances] = useState({});
  const [balancePromptAccount, setBalancePromptAccount] = useState(null);
  const [balancePin, setBalancePin] = useState("");
  const [balanceError, setBalanceError] = useState(null);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [transactionType, setTransactionType] = useState(null);

  const loadAccounts = useCallback(async () => {
    setError(null);
    try {
      const response = await apiRequest("/accounts", { token });
      setAccounts(response.data || []);
      setRevealedBalances({});
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  function refresh() {
    setRefreshing(true);
    loadAccounts();
  }

  function openBalancePrompt(account) {
    setBalancePromptAccount(account);
    setBalancePin("");
    setBalanceError(null);
  }

  function closeBalancePrompt() {
    if (balanceLoading) {
      return;
    }
    setBalancePromptAccount(null);
    setBalancePin("");
    setBalanceError(null);
  }

  async function verifyBalance(event) {
    event.preventDefault();
    setBalanceError(null);

    if (!/^\d{4}$/.test(balancePin)) {
      setBalanceError({ message: "Enter your 4 digit transaction PIN." });
      return;
    }

    setBalanceLoading(true);
    try {
      const response = await apiRequest(`/accounts/${balancePromptAccount.id}/balance`, {
        method: "POST",
        token,
        body: { transactionPin: balancePin }
      });
      setRevealedBalances((current) => ({
        ...current,
        [balancePromptAccount.id]: response.data.balance
      }));
      setBalancePromptAccount(null);
      setBalancePin("");
    } catch (err) {
      setBalanceError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setBalanceLoading(false);
    }
  }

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
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus-ring"
            >
              <Plus className="h-4 w-4" />
              Add Account
            </button>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <MetricCard
            icon={<WalletCards className="h-5 w-5" />}
            label="Active Accounts"
            value={accounts.length}
            detail={accounts.length === 1 ? "1 account on file" : `${accounts.length} accounts on file`}
          />
          <MetricCard
            icon={<WalletCards className="h-5 w-5" />}
            label="Account Mix"
            value={`${accounts.filter((account) => account.accountType === "SAVINGS").length} Savings`}
            detail={`${accounts.filter((account) => account.accountType === "CURRENT").length} Current`}
          />
          <MetricCard
            icon={<User className="h-5 w-5" />}
            label="Profile"
            value={`${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Member"}
            detail={`Member since ${formatDateTime(user?.createdAt)}`}
          />
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">Accounts</h2>
              <p className="text-sm text-zinc-500 dark:text-slate-400">Balances are revealed one account at a time.</p>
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

          <div>
            <FormError message={error?.message} validationErrors={error?.validationErrors} />
            {loading ? (
              <div className="flex items-center gap-3 py-8 text-sm text-zinc-500 dark:text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600 dark:text-emerald-300" />
                Loading accounts
              </div>
            ) : accounts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center dark:border-slate-700 dark:bg-slate-900">
                <p className="font-semibold text-zinc-800 dark:text-white">No bank accounts yet</p>
                <p className="mt-1 text-sm text-zinc-500 dark:text-slate-400">
                  Create an account to receive your opening balance.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {accounts.map((account) => {
                  const revealedBalance = revealedBalances[account.id];
                  return (
                    <article
                      key={account.id}
                      className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase text-zinc-500 dark:text-slate-400">
                            {account.accountType}
                          </p>
                          <h3 className="mt-1 font-mono text-lg font-semibold text-zinc-950 dark:text-white">
                            {account.accountNumber}
                          </h3>
                        </div>
                        <span className="rounded bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
                          {account.status}
                        </span>
                      </div>

                      <div className="mt-5 rounded border border-zinc-200 bg-zinc-50 px-3 py-3 dark:border-slate-700 dark:bg-slate-950">
                        <p className="text-xs font-semibold uppercase text-zinc-500 dark:text-slate-400">Balance</p>
                        {revealedBalance === undefined ? (
                          <button
                            type="button"
                            onClick={() => openBalancePrompt(account)}
                            className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
                          >
                            <Eye className="h-4 w-4" />
                            Click to view balance
                          </button>
                        ) : (
                          <div className="mt-2 flex items-center justify-between gap-3">
                            <p className="text-2xl font-semibold text-zinc-950 dark:text-white">
                              {formatMoney(revealedBalance)}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedBalances((current) => {
                                  const next = { ...current };
                                  delete next[account.id];
                                  return next;
                                })
                              }
                              aria-label="Hide balance"
                              title="Hide balance"
                              className="rounded p-2 text-zinc-500 hover:bg-zinc-100 dark:text-slate-400 dark:hover:bg-slate-800 focus-ring"
                            >
                              <EyeOff className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="mt-3 text-xs text-zinc-500 dark:text-slate-400">
                        Version {account.version} | Created {formatDateTime(account.createdAt)}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <AddAccountModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onCreated={loadAccounts}
        token={token}
      />

      <TransactionModal
        open={Boolean(transactionType)}
        type={transactionType || "deposit"}
        accounts={accounts}
        token={token}
        onClose={() => setTransactionType(null)}
        onSuccess={loadAccounts}
      />

      {balancePromptAccount && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-zinc-950/60 px-4 py-8">
          <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <LockKeyhole className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-950 dark:text-white">Verify Balance</h3>
                  <p className="text-sm text-zinc-500 dark:text-slate-400">{balancePromptAccount.accountNumber}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeBalancePrompt}
                aria-label="Close balance verification"
                title="Close"
                className="rounded p-2 text-zinc-500 hover:bg-zinc-100 dark:text-slate-400 dark:hover:bg-slate-800 focus-ring"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={verifyBalance} className="space-y-4 px-5 py-5">
              <FormError message={balanceError?.message} validationErrors={balanceError?.validationErrors} />

              <label className="block">
                <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">4 Digit PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={balancePin}
                  onChange={(event) => setBalancePin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
                  autoFocus
                  required
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeBalancePrompt}
                  disabled={balanceLoading}
                  className="rounded border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-70 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-ring"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={balanceLoading}
                  className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 focus-ring"
                >
                  {balanceLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function MetricCard({ icon, label, value, detail }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-zinc-500 dark:text-slate-400">{label}</p>
        <div className="text-emerald-600 dark:text-emerald-300">{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-semibold text-zinc-950 dark:text-white">{value}</p>
      <p className="mt-1 text-sm text-zinc-500 dark:text-slate-400">{detail}</p>
    </div>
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
