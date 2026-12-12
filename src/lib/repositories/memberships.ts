import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables } from "@/types/database";
import type { CreateMembershipInput, Membership } from "@/types";

function toMembership(row: Tables<"memberships">): Membership {
  return {
    id: String(row.id),
    householdId: String(row.household_id),
    storeName: row.store_name,
    memberName: row.member_name,
    membershipNumber: row.membership_number,
    expirationDate: row.expiration_date ?? "",
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export async function listMemberships(
  supabase: SupabaseClient<Database>,
  householdId: number,
): Promise<Membership[]> {
  const { data, error } = await supabase
    .from("memberships")
    .select("*")
    .eq("household_id", householdId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load memberships: ${error.message}`);
  }

  return (data ?? []).map(toMembership);
}

export async function createMembership(
  supabase: SupabaseClient<Database>,
  householdId: number,
  userId: string,
  input: CreateMembershipInput,
): Promise<Membership> {
  const expirationDate = input.expirationDate?.trim() || null;

  const { data, error } = await supabase
    .from("memberships")
    .insert({
      household_id: householdId,
      created_by: userId,
      store_name: input.storeName.trim(),
      member_name: input.memberName.trim(),
      membership_number: input.membershipNumber.trim(),
      expiration_date: expirationDate,
      notes: (input.notes ?? "").trim(),
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to save membership: ${error?.message ?? "unknown error"}`);
  }

  return toMembership(data);
}

export async function deleteMembership(
  supabase: SupabaseClient<Database>,
  id: number,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("memberships")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to delete membership: ${error.message}`);
  }

  return Boolean(data);
}
