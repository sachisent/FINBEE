import { NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { handleError } from "@/lib/db/http";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const store = await getStore();
    await store.deleteTransaction(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
