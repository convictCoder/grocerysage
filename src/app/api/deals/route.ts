import { NextResponse } from "next/server";
import { parsePositiveIntId, requireAuthenticatedContext } from "@/lib/auth/context";
import { isMembershipActive } from "@/lib/data/memberships";
import { enrichDealsForHousehold } from "@/lib/data/suggestions";
import { krogerDealProvider } from "@/lib/providers/deals/kroger";
import { createManualDeal, listHouseholdDeals, listStores } from "@/lib/repositories/deals";
import { listMemberships } from "@/lib/repositories/memberships";
import { listUncheckedShoppingItems } from "@/lib/repositories/shopping-list";
import type { DealsResponse } from "@/types";

export async function GET() {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  try {
    const [items, memberships, storedDeals, stores] = await Promise.all([
      listUncheckedShoppingItems(auth.context.supabase, auth.context.household.id),
      listMemberships(auth.context.supabase, auth.context.household.id),
      listHouseholdDeals(auth.context.supabase),
      listStores(auth.context.supabase),
    ]);

    const activeMemberships = memberships
      .filter((membership) => isMembershipActive(membership))
      .map((membership) => ({
        id: membership.id,
        storeName: membership.storeName,
        category: membership.category,
        tier: membership.tier || undefined,
      }));

    const deals = enrichDealsForHousehold(storedDeals, items, memberships);
    const unlockedCount = deals.filter((deal) => deal.membershipUnlocked).length;
    const lockedClubCount = deals.filter(
      (deal) => deal.requiresMembership && !deal.membershipUnlocked,
    ).length;

    const payload: DealsResponse = {
      deals,
      stores,
      activeMemberships,
      unlockedCount,
      lockedClubCount,
      krogerConfigured: krogerDealProvider.isConfigured(),
    };

    return NextResponse.json(payload);
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not load deals.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const {
    storeId,
    itemName,
    price,
    regularPrice,
    unit = "each",
    requiresMembership = false,
    memberBenefit = "",
    zipCode = "",
  } = body ?? {};

  const parsedStoreId = typeof storeId === "string" ? parsePositiveIntId(storeId) : null;
  if (
    !parsedStoreId ||
    typeof itemName !== "string" || !itemName.trim() || itemName.trim().length > 160 ||
    typeof price !== "number" || !Number.isFinite(price) || price <= 0 ||
    (regularPrice !== undefined &&
      regularPrice !== null &&
      (typeof regularPrice !== "number" || !Number.isFinite(regularPrice) || regularPrice <= 0)) ||
    typeof unit !== "string" || unit.trim().length > 40 ||
    typeof requiresMembership !== "boolean" ||
    typeof memberBenefit !== "string" || memberBenefit.length > 160 ||
    typeof zipCode !== "string" || zipCode.length > 16
  ) {
    return NextResponse.json(
      { error: "Select a store, enter an item name, and provide a valid price." },
      { status: 400 },
    );
  }

  try {
    const id = await createManualDeal(
      auth.context.supabase,
      auth.context.household.id,
      auth.context.user.id,
      {
        storeId: String(parsedStoreId),
        itemName,
        price,
        regularPrice: regularPrice ?? undefined,
        unit,
        requiresMembership,
        memberBenefit,
        zipCode,
      },
    );
    return NextResponse.json({ id }, { status: 201 });
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not save deal.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
