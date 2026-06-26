import { NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { handleError } from "@/lib/db/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = await getStore();
    return NextResponse.json(await store.getTransactions());
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(req: Request) {
  try {
    const store = await getStore();
    const body = await req.json();
    const created = await store.addTransaction(body);
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return handleError(e);
  }
}
