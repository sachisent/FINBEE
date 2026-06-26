import { DataStore, NotConfiguredError } from "./types";

export type Backend = "sqlite" | "firebase";

// Which backend is active. Defaults to SQLite (zero setup); set
// DATA_BACKEND=firebase to use Firestore (e.g. in production on Vercel).
export function getBackend(): Backend {
  return process.env.DATA_BACKEND === "firebase" ? "firebase" : "sqlite";
}

// Returns the active store. Adapters are imported dynamically so that, for
// example, better-sqlite3's native binary is never loaded when running on
// Firebase, and vice versa.
export async function getStore(): Promise<DataStore> {
  if (getBackend() === "firebase") {
    const mod = await import("./firebase");
    if (!mod.isFirebaseConfigured) {
      throw new NotConfiguredError("Firebase env vars are missing");
    }
    return mod.firebaseStore;
  }
  const mod = await import("./sqlite");
  return mod.getSqliteStore();
}
