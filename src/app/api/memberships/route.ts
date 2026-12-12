import { NextResponse } from "next/server";
import { requireAuthenticatedContext } from "@/lib/auth/context";
import { getStorePreset, isValidMembershipCategory } from "@/lib/data/memberships";
import { createMembership, listMemberships } from "@/lib/repositories/memberships";

export async function GET() {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  try {
    const memberships = await listMemberships(auth.context.supabase, auth.context.household.id);
    return NextResponse.json(memberships);
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not load memberships.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const { storeName, category, tier, memberName, membershipNumber, expirationDate, notes } = body ?? {};

  if (
    typeof storeName !== "string" || !storeName.trim() || storeName.trim().length > 80 ||
    typeof memberName !== "string" || !memberName.trim() || memberName.trim().length > 100 ||
    typeof membershipNumber !== "string" || !membershipNumber.trim() || membershipNumber.trim().length > 100 ||
    (category !== undefined && !isValidMembershipCategory(category)) ||
    (tier !== undefined && (typeof tier !== "string" || tier.trim().length > 80)) ||
    (expirationDate !== undefined && typeof expirationDate !== "string") ||
    (notes !== undefined && (typeof notes !== "string" || notes.length > 500))
  ) {
    return NextResponse.json(
      { error: "Store, member name, and membership number are required." },
      { status: 400 },
    );
  }

  if (expirationDate && !/^\d{4}-\d{2}-\d{2}$/.test(expirationDate.trim())) {
    return NextResponse.json(
      { error: "Expiration date must be in YYYY-MM-DD format." },
      { status: 400 },
    );
  }

  const resolvedCategory =
    category ?? getStorePreset(storeName)?.defaultCategory ?? "warehouse_club";

  try {
    const membership = await createMembership(
      auth.context.supabase,
      auth.context.household.id,
      auth.context.user.id,
      {
        storeName,
        category: resolvedCategory,
        tier,
        memberName,
        membershipNumber,
        expirationDate,
        notes,
      },
    );
    return NextResponse.json(membership, { status: 201 });
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not save membership.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
