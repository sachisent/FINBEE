"use client";
import { useState } from "react";
import AccountCard from "@/components/AccountCard";
import AccountModal from "@/components/AccountModal";
import SetupNotice from "@/components/SetupNotice";
import { Account } from "@/lib/types";
import { addAccount, updateAccount, deleteAccount } from "@/lib/api";
import { useFinanceData } from "@/lib/useFinanceData";
import { formatCurrency } from "@/lib/format";
import { Plus } from "lucide-react";

export default function AccountsPage() {
  const { accounts, loading, error, reload } = useFinanceData();
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [busy, setBusy] = useState(false);

  const currency = accounts[0]?.currency ?? "INR";
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);

  async function handleSave(data: Omit<Account, "id">) {
    setBusy(true);
    try {
      if (editing) await updateAccount(editing.id, data);
      else await addAccount(data);
      setShowModal(false);
      setEditing(null);
      await reload();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this account? Its transactions will remain but become unlinked.")) return;
    await deleteAccount(id);
    await reload();
  }

  function openNew() {
    setEditing(null);
    setShowModal(true);
  }
  function openEdit(a: Account) {
    setEditing(a);
    setShowModal(true);
  }

  if (error === "not-configured") return <SetupNotice />;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Accounts</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Net worth:{" "}
            <span className="text-white font-semibold">
              {formatCurrency(totalBalance, currency)}
            </span>
          </p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> New Account
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : error ? (
        <p className="text-red-400">Couldn’t load data: {error}</p>
      ) : accounts.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <p className="text-lg mb-2">No accounts yet</p>
          <button onClick={openNew} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">
            Create your first account →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((a) => (
            <AccountCard key={a.id} account={a} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {showModal && (
        <AccountModal
          account={editing}
          onSave={handleSave}
          onClose={() => {
            if (!busy) {
              setShowModal(false);
              setEditing(null);
            }
          }}
        />
      )}
    </div>
  );
}
