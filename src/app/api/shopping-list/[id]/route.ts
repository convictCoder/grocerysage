import { NextResponse } from "next/server";
import { parsePositiveIntId, requireAuthenticatedContext } from "@/lib/auth/context";
import { deleteShoppingItem, updateShoppingItem } from "@/lib/repositories/shopping-list";
import type { UpdateShoppingItemInput } from "@/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Invalid shopping item ID." }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const { quantity, store, checked } = body ?? {};
  const update: UpdateShoppingItemInput = {};

  if (quantity !== undefined) {
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return NextResponse.json(
        { error: "Quantity must be a whole number from 1 to 99." },
        { status: 400 },
      );
    }
    update.quantity = quantity;
  }

  if (store !== undefined) {
    if (typeof store !== "string" || store.length > 80) {
      return NextResponse.json({ error: "Store must be text up to 80 characters." }, { status: 400 });
    }
    update.store = store;
  }

  if (checked !== undefined) {
    if (typeof checked !== "boolean") {
      return NextResponse.json({ error: "Checked must be true or false." }, { status: 400 });
    }
    update.checked = checked;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Provide at least one field to update." }, { status: 400 });
  }

  try {
    const item = await updateShoppingItem(auth.context.supabase, id, update);
    if (!item) {
      return NextResponse.json({ error: "Shopping item not found." }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not update shopping item.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Invalid shopping item ID." }, { status: 400 });
  }

  try {
    const deleted = await deleteShoppingItem(auth.context.supabase, id);
    if (!deleted) {
      return NextResponse.json({ error: "Shopping item not found." }, { status: 404 });
    }
    return NextResponse.json({ message: "Shopping item removed." });
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not remove shopping item.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
