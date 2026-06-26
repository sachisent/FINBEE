import Database from "better-sqlite3";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { Account, Transaction } from "../types";
import { DataStore, sourceDelta } from "./types";

let instance: Database.Database | null = null;

function getDb(): Database.Database {
  if (instance) return instance;
  const file =
    process.env.SQLITE_PATH || path.join(process.cwd(), "data", "accounts.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      id        TEXT PRIMARY KEY,
      name      TEXT NOT NULL,
      type      TEXT NOT NULL,
      balance   REAL NOT NULL DEFAULT 0,
      currency  TEXT NOT NULL DEFAULT 'INR',
      color     TEXT NOT NULL DEFAULT '#6366f1',
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id            TEXT PRIMARY KEY,
      accountId     TEXT NOT NULL,
      accountName   TEXT NOT NULL,
      toAccountId   TEXT,
      toAccountName TEXT,
      type          TEXT NOT NULL,
      amount        REAL NOT NULL,
      category      TEXT NOT NULL,
      tags          TEXT NOT NULL DEFAULT '[]',
      note          TEXT NOT NULL DEFAULT '',
      date          TEXT NOT NULL,
      createdAt     TEXT NOT NULL
    );
  `);
  instance = db;
  return db;
}

type TxRow = Omit<Transaction, "tags"> & { tags: string };

function rowToTx(r: TxRow): Transaction {
  return { ...r, tags: JSON.parse(r.tags || "[]") } as Transaction;
}

async function getAccounts(): Promise<Account[]> {
  return getDb()
    .prepare("SELECT * FROM accounts ORDER BY datetime(createdAt) DESC")
    .all() as Account[];
}

async function addAccount(data: Omit<Account, "id">): Promise<Account> {
  const acc: Account = { id: randomUUID(), ...data };
  getDb()
    .prepare(
      `INSERT INTO accounts (id, name, type, balance, currency, color, createdAt)
       VALUES (@id, @name, @type, @balance, @currency, @color, @createdAt)`
    )
    .run(acc);
  return acc;
}

async function updateAccount(id: string, data: Partial<Account>): Promise<void> {
  const fields = Object.keys(data).filter((k) => k !== "id");
  if (fields.length === 0) return;
  const set = fields.map((f) => `${f} = @${f}`).join(", ");
  getDb()
    .prepare(`UPDATE accounts SET ${set} WHERE id = @id`)
    .run({ ...data, id });
}

async function deleteAccount(id: string): Promise<void> {
  getDb().prepare("DELETE FROM accounts WHERE id = ?").run(id);
}

async function getTransactions(): Promise<Transaction[]> {
  const rows = getDb()
    .prepare(
      "SELECT * FROM transactions ORDER BY date DESC, datetime(createdAt) DESC"
    )
    .all() as TxRow[];
  return rows.map(rowToTx);
}

async function addTransaction(
  data: Omit<Transaction, "id">
): Promise<Transaction> {
  const tx: Transaction = { id: randomUUID(), ...data };
  const db = getDb();
  db.transaction(() => {
    db.prepare(
      `INSERT INTO transactions
        (id, accountId, accountName, toAccountId, toAccountName, type, amount, category, tags, note, date, createdAt)
       VALUES
        (@id, @accountId, @accountName, @toAccountId, @toAccountName, @type, @amount, @category, @tags, @note, @date, @createdAt)`
    ).run({
      id: tx.id,
      accountId: tx.accountId,
      accountName: tx.accountName,
      toAccountId: tx.toAccountId ?? null,
      toAccountName: tx.toAccountName ?? null,
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      tags: JSON.stringify(tx.tags ?? []),
      note: tx.note ?? "",
      date: tx.date,
      createdAt: tx.createdAt,
    });
    db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(
      sourceDelta(tx),
      tx.accountId
    );
    if (tx.type === "transfer" && tx.toAccountId) {
      db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(
        tx.amount,
        tx.toAccountId
      );
    }
  })();
  return tx;
}

async function deleteTransaction(id: string): Promise<void> {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM transactions WHERE id = ?")
    .get(id) as TxRow | undefined;
  if (!row) return;
  const t = rowToTx(row);

  db.transaction(() => {
    db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
    db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(
      -sourceDelta(t),
      t.accountId
    );
    if (t.type === "transfer" && t.toAccountId) {
      db.prepare("UPDATE accounts SET balance = balance + ? WHERE id = ?").run(
        -t.amount,
        t.toAccountId
      );
    }
  })();
}

export const sqliteStore: DataStore = {
  getAccounts,
  addAccount,
  updateAccount,
  deleteAccount,
  getTransactions,
  addTransaction,
  deleteTransaction,
};

export function getSqliteStore(): DataStore {
  getDb(); // ensure schema exists
  return sqliteStore;
}
