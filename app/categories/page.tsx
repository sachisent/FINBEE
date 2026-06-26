"use client";
import { useMemo, useState } from "react";
import SetupNotice from "@/components/SetupNotice";
import { useFinanceData } from "@/lib/useFinanceData";
import { formatCurrency } from "@/lib/format";

export default function CategoriesPage() {
  const { accounts, transactions, loading, error } = useFinanceData();
  const [tab, setTab] = useState<"expense" | "income">("expense");

  const currency = accounts[0]?.currency ?? "INR";

  const { sorted, total } = useMemo(() => {
    const filtered = transactions.filter((t) => t.type === tab);
    const sum = filtered.reduce((s, t) => s + t.amount, 0);
    const byCategory: Record<string, { amount: number; count: number }> = {};
    for (const t of filtered) {
      if (!byCategory[t.category]) byCategory[t.category] = { amount: 0, count: 0 };
      byCategory[t.category].amount += t.amount;
      byCategory[t.category].count++;
    }
    return {
      sorted: Object.entries(byCategory).sort((a, b) => b[1].amount - a[1].amount),
      total: sum,
    };
  }, [transactions, tab]);

  if (error === "not-configured") return <SetupNotice />;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Categories</h1>

      <div className="flex bg-slate-800 border border-slate-700 rounded-lg p-1 gap-1 w-fit mb-6">
        {(["expense", "income"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              tab === t ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : error ? (
        <p className="text-red-400">Couldn’t load data: {error}</p>
      ) : sorted.length === 0 ? (
        <p className="text-slate-500 text-center py-20">No {tab} transactions yet</p>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate-400 mb-1">
            Total {tab}:{" "}
            <span className={tab === "income" ? "text-emerald-400" : "text-red-400"}>
              {formatCurrency(total, currency)}
            </span>
          </p>
          {sorted.map(([cat, { amount, count }]) => {
            const pct = total > 0 ? (amount / total) * 100 : 0;
            return (
              <div key={cat} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium">{cat}</p>
                    <p className="text-xs text-slate-400">
                      {count} transaction{count !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${tab === "income" ? "text-emerald-400" : "text-red-400"}`}>
                      {formatCurrency(amount, currency)}
                    </p>
                    <p className="text-xs text-slate-400">{pct.toFixed(1)}%</p>
                  </div>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${tab === "income" ? "bg-emerald-500" : "bg-red-500"}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
