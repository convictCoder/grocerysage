import { NextResponse } from "next/server";
import { requireAuthenticatedContext } from "@/lib/auth/context";
import { matchDealsForItems } from "@/lib/data/suggestions";
import { listUncheckedShoppingItems } from "@/lib/repositories/shopping-list";

export async function GET() {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  try {
    const items = await listUncheckedShoppingItems(
      auth.context.supabase,
      auth.context.household.id,
    );
    return NextResponse.json(matchDealsForItems(items));
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not load deals.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
