"use client";
import { useState, useEffect, useCallback } from "react";
import { Account, Transaction } from "./types";
import { getAccounts, getTransactions, ApiError } from "./api";

export function useFinanceData() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  // "not-configured" when the active backend isn't usable, else a message.
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [a, t] = await Promise.all([getAccounts(), getTransactions()]);
      setAccounts(a);
      setTransactions(t);
      setError(null);
    } catch (e) {
      if (e instanceof ApiError && e.code === "not-configured") {
        setError("not-configured");
      } else {
        setError(e instanceof Error ? e.message : "Failed to load data");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { accounts, transactions, loading, error, reload };
}
