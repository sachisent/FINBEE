import { Account, Transaction } from "./types";

// Error carrying the server's machine-readable code (e.g. "not-configured").
export class ApiError extends Error {
  code: string;
  status: number;
  constructor(message: string, code: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    let code = "";
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      code = body.error ?? "";
      if (code) message = code;
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(message, code, res.status);
  }
  // DELETE/PATCH may return a small ack; callers ignore it.
  return res.json() as Promise<T>;
}

// Accounts
export const getAccounts = () => request<Account[]>("/api/accounts");
export const addAccount = (data: Omit<Account, "id">) =>
  request<Account>("/api/accounts", { method: "POST", body: JSON.stringify(data) });
export const updateAccount = (id: string, data: Partial<Account>) =>
  request(`/api/accounts/${id}`, { method: "PATCH", body: JSON.stringify(data) });
export const deleteAccount = (id: string) =>
  request(`/api/accounts/${id}`, { method: "DELETE" });

// Transactions
export const getTransactions = () => request<Transaction[]>("/api/transactions");
export const addTransaction = (data: Omit<Transaction, "id">) =>
  request<Transaction>("/api/transactions", {
    method: "POST",
    body: JSON.stringify(data),
  });
export const deleteTransaction = (id: string) =>
  request(`/api/transactions/${id}`, { method: "DELETE" });
