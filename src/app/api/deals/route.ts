import { NextResponse } from "next/server";
import { requireAuthenticatedContext } from "@/lib/auth/context";
import { isMembershipActive } from "@/lib/data/memberships";
import { matchDealsForItems } from "@/lib/data/suggestions";
import { listMemberships } from "@/lib/repositories/memberships";
import { listUncheckedShoppingItems } from "@/lib/repositories/shopping-list";
import type { DealsResponse } from "@/types";

export async function GET() {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  try {
    const [items, memberships] = await Promise.all([
      listUncheckedShoppingItems(auth.context.supabase, auth.context.household.id),
      listMemberships(auth.context.supabase, auth.context.household.id),
    ]);

    const activeMemberships = memberships
      .filter((membership) => isMembershipActive(membership))
      .map((membership) => ({
        id: membership.id,
        storeName: membership.storeName,
        category: membership.category,
        tier: membership.tier || undefined,
      }));

    const deals = matchDealsForItems(items, memberships);
    const unlockedCount = deals.filter((deal) => deal.membershipUnlocked).length;
    const lockedClubCount = deals.filter(
      (deal) => deal.requiresMembership && !deal.membershipUnlocked,
    ).length;

    const payload: DealsResponse = {
      deals,
      activeMemberships,
      unlockedCount,
      lockedClubCount,
    };

    return NextResponse.json(payload);
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not load deals.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
