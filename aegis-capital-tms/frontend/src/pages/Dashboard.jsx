import {
  ArrowDownCircle,
  ArrowUpCircle,
  Loader2,
  Plus,
  RefreshCw,
  Send,
  User,
  WalletCards
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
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

  const totalBalance = useMemo(
    () => accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0),
    [accounts]
  );

  function refresh() {
    setRefreshing(true);
    loadAccounts();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="flex flex-col gap-4 rounded border border-zinc-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-emerald-700">Secure Dashboard</p>
            <h1 className="mt-1 text-2xl font-semibold text-zinc-950">
              Welcome, {user?.firstName} {user?.lastName}
            </h1>
            <p className="mt-1 text-sm text-zinc-500">{user?.email} | Mobile {user?.mobileNumber}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={refresh}
              className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 focus-ring"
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
          <div className="rounded border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-500">Total Balance</p>
              <WalletCards className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">{formatMoney(totalBalance)}</p>
          </div>
          <div className="rounded border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-500">Active Accounts</p>
              <WalletCards className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold text-zinc-950">{accounts.length}</p>
          </div>
          <div className="rounded border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-zinc-500">Profile</p>
              <User className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="mt-3 text-base font-semibold text-zinc-950">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-zinc-500">Member since {formatDateTime(user?.createdAt)}</p>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-950">Accounts</h2>
              <p className="text-sm text-zinc-500">Balances refresh after every completed operation.</p>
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
              <div className="flex items-center gap-3 py-8 text-sm text-zinc-500">
                <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
                Loading accounts
              </div>
            ) : accounts.length === 0 ? (
              <div className="rounded border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center">
                <p className="font-semibold text-zinc-800">No bank accounts yet</p>
                <p className="mt-1 text-sm text-zinc-500">Create an account to receive your opening balance.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {accounts.map((account) => (
                  <article key={account.id} className="rounded border border-zinc-200 bg-zinc-50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                          {account.accountType}
                        </p>
                        <h3 className="mt-1 font-mono text-lg font-semibold text-zinc-950">{account.accountNumber}</h3>
                      </div>
                      <span className="rounded bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                        {account.status}
                      </span>
                    </div>
                    <p className="mt-5 text-2xl font-semibold text-zinc-950">{formatMoney(account.balance)}</p>
                    <p className="mt-2 text-xs text-zinc-500">Version {account.version} | Created {formatDateTime(account.createdAt)}</p>
                  </article>
                ))}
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
    </AppShell>
  );
}

function ActionButton({ icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 focus-ring"
    >
      {icon}
      {label}
    </button>
  );
}
