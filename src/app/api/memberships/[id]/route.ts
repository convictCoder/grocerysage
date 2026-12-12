import { NextResponse } from "next/server";
import { parsePositiveIntId, requireAuthenticatedContext } from "@/lib/auth/context";
import { deleteMembership } from "@/lib/repositories/memberships";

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
