export type AccountType = "bank" | "cash" | "credit" | "savings" | "investment";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  color: string;
  createdAt: string;
}

export type TransactionType = "income" | "expense" | "transfer";

export interface Transaction {
  id: string;
  accountId: string;
  accountName: string;
  // For transfers: the destination account
  toAccountId?: string;
  toAccountName?: string;
  type: TransactionType;
  amount: number;
  category: string;
  tags: string[];
  note: string;
  date: string;
  createdAt: string;
}

export const CATEGORIES = {
  income: ["Salary", "Freelance", "Investment", "Gift", "Refund", "Other"],
  expense: [
    "Food & Dining",
    "Transport",
    "Shopping",
    "Bills & Utilities",
    "Health",
    "Entertainment",
    "Education",
    "Travel",
    "Home",
    "Other",
  ],
  transfer: ["Transfer"],
};

export const ACCOUNT_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f43f5e",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#0ea5e9",
  "#3b82f6",
];
