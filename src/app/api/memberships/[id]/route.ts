import { NextResponse } from "next/server";
import { parsePositiveIntId, requireAuthenticatedContext } from "@/lib/auth/context";
import { isValidMembershipCategory } from "@/lib/data/memberships";
import { deleteMembership, updateMembership } from "@/lib/repositories/memberships";
import type { UpdateMembershipInput } from "@/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (!id) {
    return NextResponse.json({ error: "Invalid membership ID." }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const { storeName, category, tier, memberName, membershipNumber, expirationDate, notes } = body ?? {};
  const update: UpdateMembershipInput = {};

  if (storeName !== undefined) {
    if (typeof storeName !== "string" || !storeName.trim() || storeName.trim().length > 80) {
      return NextResponse.json({ error: "Store name must be 1–80 characters." }, { status: 400 });
    }
    update.storeName = storeName;
  }

  if (category !== undefined) {
    if (!isValidMembershipCategory(category)) {
      return NextResponse.json({ error: "Invalid membership category." }, { status: 400 });
    }
    update.category = category;
  }

  if (tier !== undefined) {
    if (typeof tier !== "string" || tier.trim().length > 80) {
      return NextResponse.json({ error: "Tier must be up to 80 characters." }, { status: 400 });
    }
    update.tier = tier;
  }

  if (memberName !== undefined) {
    if (typeof memberName !== "string" || !memberName.trim() || memberName.trim().length > 100) {
      return NextResponse.json({ error: "Member name must be 1–100 characters." }, { status: 400 });
    }
    update.memberName = memberName;
  }

  if (membershipNumber !== undefined) {
    if (
      typeof membershipNumber !== "string" ||
      !membershipNumber.trim() ||
      membershipNumber.trim().length > 100
    ) {
      return NextResponse.json({ error: "Membership number must be 1–100 characters." }, { status: 400 });
    }
    update.membershipNumber = membershipNumber;
  }

  if (expirationDate !== undefined) {
    if (typeof expirationDate !== "string") {
      return NextResponse.json({ error: "Expiration date must be text." }, { status: 400 });
    }
    if (expirationDate.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(expirationDate.trim())) {
      return NextResponse.json(
        { error: "Expiration date must be in YYYY-MM-DD format." },
        { status: 400 },
      );
    }
    update.expirationDate = expirationDate;
  }

  if (notes !== undefined) {
    if (typeof notes !== "string" || notes.length > 500) {
      return NextResponse.json({ error: "Notes must be up to 500 characters." }, { status: 400 });
    }
    update.notes = notes;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Provide at least one field to update." }, { status: 400 });
  }

  try {
    const updated = await updateMembership(auth.context.supabase, id, update);
    if (!updated) {
      return NextResponse.json({ error: "Membership not found." }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not update membership.";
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
    return NextResponse.json({ error: "Invalid membership ID." }, { status: 400 });
  }

  try {
    const deleted = await deleteMembership(auth.context.supabase, id);
    if (!deleted) {
      return NextResponse.json({ error: "Membership not found." }, { status: 404 });
    }
    return NextResponse.json({ message: "Membership removed." });
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not remove membership.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
