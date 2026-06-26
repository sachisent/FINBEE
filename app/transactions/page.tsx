"use client";
import { useMemo, useState } from "react";
import TransactionModal from "@/components/TransactionModal";
import SetupNotice from "@/components/SetupNotice";
import { Transaction } from "@/lib/types";
import { addTransaction, deleteTransaction } from "@/lib/api";
import { useFinanceData } from "@/lib/useFinanceData";
import { formatCurrency, formatDate } from "@/lib/format";
import { Plus, Trash2, Search } from "lucide-react";

type Filter = "all" | "income" | "expense" | "transfer";

export default function TransactionsPage() {
  const { accounts, transactions, loading, error, reload } = useFinanceData();
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<Filter>("all");

  const currency = accounts[0]?.currency ?? "INR";

  async function handleSave(data: Omit<Transaction, "id">) {
    await addTransaction(data); // updates account balance(s) atomically
    setShowModal(false);
    await reload();
  }

  async function handleDelete(t: Transaction) {
    if (!confirm("Delete this transaction?")) return;
    await deleteTransaction(t.id); // server reverses the balance change atomically
    await reload();
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return transactions.filter((t) => {
      const matchType = filterType === "all" || t.type === filterType;
      const matchSearch =
        !q ||
        t.category.toLowerCase().includes(q) ||
        t.note.toLowerCase().includes(q) ||
        t.accountName.toLowerCase().includes(q) ||
        (t.toAccountName ?? "").toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q));
      return matchType && matchSearch;
    });
  }, [transactions, search, filterType]);

  if (error === "not-configured") return <SetupNotice />;

  const sign = (t: Transaction) =>
    t.type === "income" ? "+" : t.type === "expense" ? "-" : "";
  const amountColor = (t: Transaction) =>
    t.type === "income"
      ? "text-emerald-400"
      : t.type === "transfer"
      ? "text-blue-400"
      : "text-red-400";

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Transactions</h1>
        <button
          onClick={() => setShowModal(true)}
          disabled={accounts.length === 0}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by category, note, tag, account…"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
        {(["all", "income", "expense", "transfer"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilterType(f)}
            className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
              filterType === f
                ? "bg-indigo-600 text-white"
                : "bg-slate-800 border border-slate-700 text-slate-400 hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : error ? (
        <p className="text-red-400">Couldn’t load data: {error}</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <p className="text-lg mb-2">
            {transactions.length === 0 ? "No transactions yet" : "No results"}
          </p>
          {accounts.length === 0 && <p className="text-sm">Create an account first</p>}
        </div>
      ) : (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-700">
              <tr className="text-left text-slate-400">
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 font-medium">Tags</th>
                <th className="px-4 py-3 font-medium">Note</th>
                <th className="px-4 py-3 font-medium text-right">Amount</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                >
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{formatDate(t.date)}</td>
                  <td className="px-4 py-3 font-medium">{t.category}</td>
                  <td className="px-4 py-3 text-slate-400">
                    {t.accountName}
                    {t.type === "transfer" && t.toAccountName ? (
                      <span className="text-blue-400"> → {t.toAccountName}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {t.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded text-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400 max-w-[120px] truncate">{t.note}</td>
                  <td className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${amountColor(t)}`}>
                    {sign(t)}
                    {formatCurrency(t.amount, currency)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(t)}
                      className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <TransactionModal
          accounts={accounts}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
