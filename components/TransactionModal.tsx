"use client";
import { useState } from "react";
import { Transaction, TransactionType, Account, CATEGORIES } from "@/lib/types";
import { X } from "lucide-react";

interface Props {
  accounts: Account[];
  onSave: (data: Omit<Transaction, "id">) => void;
  onClose: () => void;
}

export default function TransactionModal({ accounts, onSave, onClose }: Props) {
  const [type, setType] = useState<TransactionType>("expense");
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [toAccountId, setToAccountId] = useState(accounts[1]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [tags, setTags] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [error, setError] = useState("");

  const categories = CATEGORIES[type];

  function handleTypeChange(t: TransactionType) {
    setType(t);
    setCategory(CATEGORIES[t][0]);
    setError("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (type === "transfer" && (!toAccountId || toAccountId === accountId)) {
      setError("Pick a different destination account for the transfer.");
      return;
    }
    const account = accounts.find((a) => a.id === accountId);
    const toAccount = accounts.find((a) => a.id === toAccountId);
    onSave({
      accountId,
      accountName: account?.name ?? "",
      ...(type === "transfer"
        ? { toAccountId, toAccountName: toAccount?.name ?? "" }
        : {}),
      type,
      amount: parseFloat(amount) || 0,
      category,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      note,
      date,
      createdAt: new Date().toISOString(),
    });
  }

  const typeBtn = (t: TransactionType, label: string, color: string) => (
    <button
      type="button"
      onClick={() => handleTypeChange(t)}
      className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        type === t ? color : "text-slate-400 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-2xl w-full max-w-md border border-slate-700 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <h2 className="font-semibold text-white">New Transaction</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <div className="flex bg-slate-700 rounded-lg p-1 gap-1">
            {typeBtn("income", "Income", "bg-emerald-600 text-white")}
            {typeBtn("expense", "Expense", "bg-red-600 text-white")}
            {typeBtn("transfer", "Transfer", "bg-blue-600 text-white")}
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Amount</label>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              placeholder="0.00"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">
                {type === "transfer" ? "From Account" : "Account"}
              </label>
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          {type === "transfer" && (
            <div>
              <label className="text-xs text-slate-400 mb-1 block">To Account</label>
              <select
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Tags (comma separated)</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              placeholder="groceries, weekly"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 mb-1 block">Note</label>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              placeholder="Optional note"
            />
          </div>
          {error && (
            <p className="text-sm text-red-400 -mt-1">{error}</p>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-slate-600 text-slate-300 text-sm hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 transition-colors"
            >
              Add Transaction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
