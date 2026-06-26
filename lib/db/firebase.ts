import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  writeBatch,
  increment,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "../firebase";
import { Account, Transaction } from "../types";
import { DataStore, sourceDelta } from "./types";

export { isFirebaseConfigured };

async function getAccounts(): Promise<Account[]> {
  const snap = await getDocs(
    query(collection(db, "accounts"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Account));
}

async function addAccount(data: Omit<Account, "id">): Promise<Account> {
  const ref = doc(collection(db, "accounts"));
  await setDoc(ref, data);
  return { id: ref.id, ...data };
}

async function updateAccount(id: string, data: Partial<Account>): Promise<void> {
  await updateDoc(doc(db, "accounts", id), data as Record<string, unknown>);
}

async function deleteAccount(id: string): Promise<void> {
  await deleteDoc(doc(db, "accounts", id));
}

async function getTransactions(): Promise<Transaction[]> {
  const snap = await getDocs(
    query(collection(db, "transactions"), orderBy("date", "desc"))
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
}

async function addTransaction(
  data: Omit<Transaction, "id">
): Promise<Transaction> {
  const batch = writeBatch(db);
  const ref = doc(collection(db, "transactions"));
  batch.set(ref, data);

  batch.update(doc(db, "accounts", data.accountId), {
    balance: increment(sourceDelta(data)),
  });
  if (data.type === "transfer" && data.toAccountId) {
    batch.update(doc(db, "accounts", data.toAccountId), {
      balance: increment(data.amount),
    });
  }

  await batch.commit();
  return { id: ref.id, ...data };
}

async function deleteTransaction(id: string): Promise<void> {
  const ref = doc(db, "transactions", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const t = { id: snap.id, ...snap.data() } as Transaction;

  const batch = writeBatch(db);
  batch.delete(ref);
  batch.update(doc(db, "accounts", t.accountId), {
    balance: increment(-sourceDelta(t)),
  });
  if (t.type === "transfer" && t.toAccountId) {
    batch.update(doc(db, "accounts", t.toAccountId), {
      balance: increment(-t.amount),
    });
  }

  await batch.commit();
}

export const firebaseStore: DataStore = {
  getAccounts,
  addAccount,
  updateAccount,
  deleteAccount,
  getTransactions,
  addTransaction,
  deleteTransaction,
};
