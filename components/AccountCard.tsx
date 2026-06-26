"use client";
import { Account } from "@/lib/types";
import { Pencil, Trash2 } from "lucide-react";

interface Props {
  account: Account;
  onEdit: (a: Account) => void;
  onDelete: (id: string) => void;
}

const TYPE_LABELS: Record<string, string> = {
  bank: "Bank",
  cash: "Cash",
  credit: "Credit Card",
  savings: "Savings",
  investment: "Investment",
};

export default function AccountCard({ account, onEdit, onDelete }: Props) {
  const isNegative = account.balance < 0;
  return (
    <div
      className="rounded-xl p-4 flex flex-col gap-3 bg-slate-800 border border-slate-700 hover:border-slate-500 transition-colors"
      style={{ borderLeftColor: account.color, borderLeftWidth: 4 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wider">
            {TYPE_LABELS[account.type]}
          </p>
          <h3 className="font-semibold text-white mt-0.5">{account.name}</h3>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(account)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(account.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <p className={`text-2xl font-bold ${isNegative ? "text-red-400" : "text-emerald-400"}`}>
        {account.currency} {account.balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}
