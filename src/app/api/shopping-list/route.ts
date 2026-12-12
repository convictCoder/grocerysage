import { NextResponse } from "next/server";
import { requireAuthenticatedContext } from "@/lib/auth/context";
import { createShoppingItem, listShoppingItems } from "@/lib/repositories/shopping-list";

export async function GET() {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  try {
    const items = await listShoppingItems(
      auth.context.supabase,
      auth.context.household.defaultListId,
    );
    return NextResponse.json(items);
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not load shopping list.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const { name, quantity = 1, store = "" } = body ?? {};

  if (
    typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
    typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 99 ||
    typeof store !== "string" || store.length > 80
  ) {
    return NextResponse.json(
      { error: "Enter an item name, a quantity from 1 to 99, and a valid store." },
      { status: 400 },
    );
  }

  try {
    const item = await createShoppingItem(
      auth.context.supabase,
      auth.context.household.id,
      auth.context.household.defaultListId,
      auth.context.user.id,
      { name, quantity, store },
    );
    return NextResponse.json(item, { status: 201 });
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not add shopping item.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
