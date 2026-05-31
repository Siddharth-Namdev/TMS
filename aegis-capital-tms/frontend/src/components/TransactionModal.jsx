import { Loader2, Search, X } from "lucide-react";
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
  const [error, setError] = useState(null);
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
      setError(null);
    }
  }, [accounts, open, type]);

  if (!open) {
    return null;
  }

  async function verifyRecipient() {
    setError(null);
    setRecipient(null);
    if (!targetAccountNumber.trim()) {
      setError({ message: "Enter the target account number before verification." });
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

  async function submit(event) {
    event.preventDefault();
    setError(null);

    if (!accountId) {
      setError({ message: "Select an account." });
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError({ message: "Enter an amount greater than zero." });
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError({ message: "Enter your 4 digit transaction PIN." });
      return;
    }
    if (type === "transfer" && !recipient) {
      setError({ message: "Verify the recipient before proceeding." });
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
      onSuccess();
      onClose();
    } catch (err) {
      setError({ message: err.message, validationErrors: err.validationErrors });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-950/40 px-4 py-8">
      <div className="w-full max-w-lg rounded border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950">{titles[type]}</h2>
            <p className="text-sm text-zinc-500">PIN validation is required before funds move.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transaction form"
            title="Close"
            className="rounded p-2 text-zinc-500 hover:bg-zinc-100 focus-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 px-5 py-5">
          <FormError message={error?.message} validationErrors={error?.validationErrors} />

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">
              {type === "transfer" ? "Source Account" : "Account"}
            </span>
            <select
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
              className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-2 text-zinc-900 focus-ring"
              required
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.accountType} - {account.accountNumber} - Balance {account.balance}
                </option>
              ))}
            </select>
          </label>

          {selectedAccount && (
            <div className="rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-600">
              Selected account status: <span className="font-semibold">{selectedAccount.status}</span>
            </div>
          )}

          {type === "transfer" && (
            <div className="space-y-3">
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Target Account Number</span>
                <div className="mt-1 flex gap-2">
                  <input
                    value={targetAccountNumber}
                    onChange={(event) => {
                      setTargetAccountNumber(event.target.value.replace(/\D/g, ""));
                      setRecipient(null);
                    }}
                    className="w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
                    placeholder="Enter recipient account number"
                    required
                  />
                  <button
                    type="button"
                    onClick={verifyRecipient}
                    disabled={verifying}
                    className="inline-flex items-center gap-2 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-70 focus-ring"
                  >
                    {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    Verify
                  </button>
                </div>
              </label>

              {recipient && (
                <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                  Recipient: <span className="font-semibold">{recipient.accountHolderName}</span>,{" "}
                  {recipient.maskedAccountNumber} ({recipient.accountType})
                </div>
              )}
            </div>
          )}

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Amount</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-zinc-700">Transaction PIN</span>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))}
              className="mt-1 w-full rounded border border-zinc-300 px-3 py-2 focus-ring"
              required
            />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 focus-ring"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 focus-ring"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Proceed
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
