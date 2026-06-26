"use client";
import { useMemo } from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Wallet, ArrowLeftRight } from "lucide-react";
import { useFinanceData } from "@/lib/useFinanceData";
import { formatCurrency, formatDate } from "@/lib/format";
import SetupNotice from "@/components/SetupNotice";

const PIE_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f43f5e", "#f97316", "#22c55e"];

export default function Dashboard() {
  const { accounts, transactions, loading, error } = useFinanceData();
  const currency = accounts[0]?.currency ?? "INR";

  const totalBalance = useMemo(
    () => accounts.reduce((s, a) => s + a.balance, 0),
    [accounts]
  );

  const { monthIncome, monthExpense } = useMemo(() => {
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      if (t.date.slice(0, 7) !== key) continue;
      if (t.type === "income") income += t.amount;
      else if (t.type === "expense") expense += t.amount;
    }
    return { monthIncome: income, monthExpense: expense };
  }, [transactions]);

  const pieData = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const t of transactions) {
      if (t.type !== "expense") continue;
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    }
    return Object.entries(totals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const trendData = useMemo(() => {
    const monthMap: Record<string, { income: number; expense: number }> = {};
    for (const t of transactions) {
      const month = t.date.slice(0, 7);
      if (!monthMap[month]) monthMap[month] = { income: 0, expense: 0 };
      if (t.type === "income") monthMap[month].income += t.amount;
      if (t.type === "expense") monthMap[month].expense += t.amount;
    }
    return Object.entries(monthMap)
      .sort()
      .slice(-6)
      .map(([month, vals]) => ({ month: month.slice(5), ...vals }));
  }, [transactions]);

  const recentTxns = transactions.slice(0, 5);

  if (error === "not-configured") return <SetupNotice />;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
      <p className="text-slate-400 text-sm mb-6">
        Your money at a glance ·{" "}
        {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
      </p>

      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : error ? (
        <p className="text-red-400">Couldn’t load data: {error}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              {
                label: "Net Worth",
                value: formatCurrency(totalBalance, currency),
                icon: <Wallet size={20} />,
                color: "bg-indigo-600/20 text-indigo-400",
              },
              {
                label: "Income (this month)",
                value: formatCurrency(monthIncome, currency),
                icon: <TrendingUp size={20} />,
                color: "bg-emerald-600/20 text-emerald-400",
              },
              {
                label: "Expenses (this month)",
                value: formatCurrency(monthExpense, currency),
                icon: <TrendingDown size={20} />,
                color: "bg-red-600/20 text-red-400",
              },
              {
                label: "Transactions",
                value: String(transactions.length),
                icon: <ArrowLeftRight size={20} />,
                color: "bg-blue-600/20 text-blue-400",
              },
            ].map(({ label, value, icon, color }) => (
              <div
                key={label}
                className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center gap-4"
              >
                <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 truncate">{label}</p>
                  <p className="text-xl font-bold text-white truncate">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <h3 className="font-semibold mb-4">Monthly Trend</h3>
              {trendData.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-10">No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={trendData}>
                    <XAxis dataKey="month" stroke="#475569" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#475569" tick={{ fontSize: 12 }} />
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value), currency)}
                      contentStyle={{ background: "#1e293b", border: "none", borderRadius: 8 }}
                    />
                    <Area type="monotone" dataKey="income" stroke="#22c55e" fill="#22c55e20" name="Income" />
                    <Area type="monotone" dataKey="expense" stroke="#f43f5e" fill="#f43f5e20" name="Expense" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
              <h3 className="font-semibold mb-4">Expense by Category</h3>
              {pieData.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-10">No expenses yet</p>
              ) : (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="50%" height={180}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={70}>
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => formatCurrency(Number(value), currency)}
                        contentStyle={{ background: "#1e293b", border: "none", borderRadius: 8 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-col gap-1.5 text-sm flex-1">
                    {pieData.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                        <span className="text-slate-400 truncate max-w-[100px]">{d.name}</span>
                        <span className="text-white font-medium ml-auto">
                          {formatCurrency(d.value, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Recent Transactions</h3>
              <Link href="/transactions" className="text-xs text-indigo-400 hover:text-indigo-300">
                View all →
              </Link>
            </div>
            {recentTxns.length === 0 ? (
              <p className="text-slate-500 text-sm text-center py-6">No transactions yet</p>
            ) : (
              <div className="flex flex-col gap-2">
                {recentTxns.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between py-2 border-b border-slate-700 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{t.category}</p>
                      <p className="text-xs text-slate-400 truncate">
                        {t.accountName}
                        {t.type === "transfer" && t.toAccountName ? ` → ${t.toAccountName}` : ""} ·{" "}
                        {formatDate(t.date)}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-semibold shrink-0 ${
                        t.type === "income"
                          ? "text-emerald-400"
                          : t.type === "transfer"
                          ? "text-blue-400"
                          : "text-red-400"
                      }`}
                    >
                      {t.type === "income" ? "+" : t.type === "expense" ? "-" : ""}
                      {formatCurrency(t.amount, currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
