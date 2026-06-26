import { NextResponse } from "next/server";
import { NotConfiguredError } from "./types";

// Maps backend errors to JSON HTTP responses the client understands.
export function handleError(e: unknown) {
  if (e instanceof NotConfiguredError) {
    return NextResponse.json({ error: "not-configured" }, { status: 503 });
  }
  console.error("[api]", e);
  return NextResponse.json(
    { error: e instanceof Error ? e.message : "Server error" },
    { status: 500 }
  );
}
