import { NextResponse } from "next/server";
import { getStore } from "@/lib/db";
import { handleError } from "@/lib/db/http";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const store = await getStore();
    const body = await req.json();
    await store.updateAccount(id, body);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const store = await getStore();
    await store.deleteAccount(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
