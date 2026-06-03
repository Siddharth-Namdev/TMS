import { Loader2, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import AppShell from "../components/AppShell.jsx";
import FormError from "../components/FormError.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDateTime, formatMoney } from "../utils/format.js";

export default function History() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadHistory = useCallback(async () => {
    setError(null);
    try {
      const response = await apiRequest("/transactions/history", { token });
      setTransactions(response.data || []);
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  function refresh() {
    setRefreshing(true);
    loadHistory();
  }

  return (
    <AppShell>
      <section className="rounded-lg border border-zinc-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-zinc-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
          <div>
            <h1 className="text-xl font-semibold text-zinc-950 dark:text-white">Transaction History</h1>
            <p className="text-sm text-zinc-500 dark:text-slate-400">Successful and failed transactions involving your accounts.</p>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="inline-flex items-center gap-2 rounded border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 focus-ring"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="p-5">
          <FormError message={error?.message} validationErrors={error?.validationErrors} />

          {loading ? (
            <div className="flex items-center gap-3 py-8 text-sm text-zinc-500 dark:text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-600 dark:text-emerald-300" />
              Loading transaction history
            </div>
          ) : transactions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center dark:border-slate-700 dark:bg-slate-950">
              <p className="font-semibold text-zinc-800 dark:text-white">No transactions found</p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-slate-400">Activity appears here after deposits, withdrawals, or transfers.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-zinc-200 text-left text-sm dark:divide-slate-700">
                <thead className="bg-zinc-50 text-xs uppercase text-zinc-500 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-3 font-semibold">Reference</th>
                    <th className="px-3 py-3 font-semibold">Type</th>
                    <th className="px-3 py-3 font-semibold">Amount</th>
                    <th className="px-3 py-3 font-semibold">Sender</th>
                    <th className="px-3 py-3 font-semibold">Receiver</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 bg-white dark:divide-slate-700 dark:bg-slate-900">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-zinc-700 dark:text-slate-300">
                        {transaction.transactionReference}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-zinc-900 dark:text-white">{transaction.type}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-zinc-900 dark:text-white">{formatMoney(transaction.amount)}</td>
                      <td className="px-3 py-3 text-zinc-700 dark:text-slate-300">
                        {transaction.senderName || "Bank"}
                        {transaction.senderAccountId && (
                          <span className="block text-xs text-zinc-500 dark:text-slate-400">
                            ID {transaction.senderAccountId} | {transaction.senderMaskedAccountNumber}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-zinc-700 dark:text-slate-300">
                        {transaction.receiverName || "Bank"}
                        {transaction.receiverAccountId && (
                          <span className="block text-xs text-zinc-500 dark:text-slate-400">
                            ID {transaction.receiverAccountId} | {transaction.receiverMaskedAccountNumber}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <StatusBadge status={transaction.status} />
                        {transaction.failureReason && (
                          <span className="mt-1 block max-w-[220px] text-xs text-red-700 dark:text-red-300">{transaction.failureReason}</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-zinc-600 dark:text-slate-300">
                        {formatDateTime(transaction.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}

function StatusBadge({ status }) {
  const success = status === "SUCCESS";
  return (
    <span
      className={`rounded px-2 py-1 text-xs font-semibold ${
        success
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200"
          : "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-200"
      }`}
    >
      {status}
    </span>
  );
}
