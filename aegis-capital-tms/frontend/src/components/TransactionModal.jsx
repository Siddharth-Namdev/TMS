import { Loader2, LockKeyhole, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/client.js";
import FormError from "./FormError.jsx";

const titles = {
  deposit: "Deposit Funds",
  withdraw: "Withdraw Funds",
  transfer: "Transfer Funds"
};

const endpoints = {
  deposit: "/transactions/deposit",
  withdraw: "/transactions/withdraw",
  transfer: "/transactions/transfer"
};

export default function TransactionModal({ open, type, accounts, token, onClose, onSuccess }) {
  const [accountId, setAccountId] = useState("");
  const [targetAccountNumber, setTargetAccountNumber] = useState("");
  const [recipient, setRecipient] = useState(null);
  const [amount, setAmount] = useState("");
  const [pin, setPin] = useState("");
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [error, setError] = useState(null);
  const [pinError, setPinError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const selectedAccount = useMemo(
    () => accounts.find((account) => String(account.id) === String(accountId)),
    [accountId, accounts]
  );

  useEffect(() => {
    if (open) {
      setAccountId(accounts[0]?.id ? String(accounts[0].id) : "");
      setTargetAccountNumber("");
      setRecipient(null);
      setAmount("");
      setPin("");
      setPinModalOpen(false);
      setError(null);
      setPinError(null);
    }
  }, [accounts, open, type]);

  if (!open) {
    return null;
  }

  async function verifyRecipient() {
    setError(null);
    setRecipient(null);
    if (!/^\d{10}$/.test(targetAccountNumber.trim())) {
      setError({ message: "Enter a 10 digit target account number before verification." });
      return;
    }

    setVerifying(true);
    try {
      const response = await apiRequest(`/transactions/recipient/${encodeURIComponent(targetAccountNumber.trim())}`, {
        token
      });
      setRecipient(response.data);
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setVerifying(false);
    }
  }

  function proceed(event) {
    event.preventDefault();
    setError(null);
    setPinError(null);

    if (!accountId) {
      setError({ message: "Select an account." });
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError({ message: "Enter an amount greater than zero." });
      return;
    }
    if (type === "transfer" && !recipient) {
      setError({ message: "Verify the recipient before proceeding." });
      return;
    }

    setPin("");
    setPinModalOpen(true);
  }

  async function confirmPin(event) {
    event.preventDefault();
    setPinError(null);

    if (!/^\d{4}$/.test(pin)) {
      setPinError({ message: "Enter your 4 digit transaction PIN." });
      return;
    }

    const body =
      type === "transfer"
        ? {
            sourceAccountId: Number(accountId),
            targetAccountNumber: targetAccountNumber.trim(),
            amount,
            transactionPin: pin
          }
        : {
            accountId: Number(accountId),
            amount,
            transactionPin: pin
          };

    setSaving(true);
    try {
      await apiRequest(endpoints[type], {
        method: "POST",
        token,
        body
      });
      setPinModalOpen(false);
      onSuccess();
      onClose();
    } catch (err) {
      setPinError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/50 px-4 py-8">
      <div className="relative w-full max-w-lg rounded-lg border border-zinc-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-slate-700">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">{titles[type]}</h2>
            <p className="text-sm text-zinc-500 dark:text-slate-400">Review Details</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction form"
            title="Close"
            className="rounded p-2 text-zinc-500 hover:bg-zinc-100 dark:text-slate-400 dark:hover:bg-slate-800 focus-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={proceed} className="space-y-4 px-5 py-5">
          <FormError message={error?.message} validationErrors={error?.validationErrors} />

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">
              {type === "transfer" ? "Source Account" : "Account"}
            </span>
            <select
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
              required
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.accountType} - {account.accountNumber}
                </option>
              ))}
            </select>
          </label>

          {selectedAccount && (
            <div className="rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
              Selected account status: <span className="font-semibold">{selectedAccount.status}</span>
            </div>
          )}

          {type === "transfer" && (
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Target Account Number</span>
                <div className="mt-1 flex gap-2">
                  <input
                    value={targetAccountNumber}
                    onChange={(event) => {
                      setTargetAccountNumber(event.target.value.replace(/\D/g, "").slice(0, 10));
                      setRecipient(null);
                    }}
                    inputMode="numeric"
                    maxLength={10}
                    className="w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
                    placeholder="10 digit account number"
                    required
                  />
                  <button
                    type="button"
                    onClick={verifyRecipient}
                    disabled={verifying}
                    className="inline-flex items-center gap-2 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-70 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20 focus-ring"
                  >
                    {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    Verify
                  </button>
                </div>
              </label>

              {recipient && (
                <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                  Recipient: <span className="font-semibold">{recipient.accountHolderName}</span>,{" "}
                  {recipient.maskedAccountNumber} ({recipient.accountType})
                </div>
              )}
            </div>
          )}

          <label className="block">
            <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">Amount</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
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
              className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus-ring"
            >
              Proceed
            </button>
          </div>
        </form>
      </div>

      {pinModalOpen && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-zinc-950/60 px-4 py-8">
          <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center gap-3 border-b border-zinc-200 px-5 py-4 dark:border-slate-700">
              <div className="grid h-9 w-9 place-items-center rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
                <LockKeyhole className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold text-zinc-950 dark:text-white">Enter Transaction PIN</h3>
                <p className="text-sm text-zinc-500 dark:text-slate-400">{selectedAccount?.accountNumber}</p>
              </div>
            </div>

            <form onSubmit={confirmPin} className="space-y-4 px-5 py-5">
              <FormError message={pinError?.message} validationErrors={pinError?.validationErrors} />

              <label className="block">
                <span className="text-sm font-medium text-zinc-700 dark:text-slate-300">4 Digit PIN</span>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus-ring"
                  autoFocus
                  required
                />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  disabled={saving}
                  className="rounded border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-70 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-ring"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 focus-ring"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
