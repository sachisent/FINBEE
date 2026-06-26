import { Account, Transaction } from "../types";

// A single interface both backends (SQLite, Firebase) implement, so the rest
// of the app never cares which one is active.
export interface DataStore {
  getAccounts(): Promise<Account[]>;
  addAccount(data: Omit<Account, "id">): Promise<Account>;
  updateAccount(id: string, data: Partial<Account>): Promise<void>;
  deleteAccount(id: string): Promise<void>;

  getTransactions(): Promise<Transaction[]>;
  addTransaction(data: Omit<Transaction, "id">): Promise<Transaction>;
  // Looks up the transaction by id and reverses its balance effect.
  deleteTransaction(id: string): Promise<void>;
}

// Thrown when the selected backend isn't usable (e.g. Firebase env vars missing).
export class NotConfiguredError extends Error {
  constructor(message = "Backend not configured") {
    super(message);
    this.name = "NotConfiguredError";
  }
}

// Net effect of a transaction on its SOURCE account balance.
// Income adds; expense and transfer both leave the source account.
export function sourceDelta(t: Pick<Transaction, "type" | "amount">): number {
  return t.type === "income" ? t.amount : -t.amount;
}
