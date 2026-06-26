import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the native SQLite addon out of the bundle so it loads from
  // node_modules at runtime (required for Vercel/serverless builds).
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
