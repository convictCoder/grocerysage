import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables, TablesUpdate } from "@/types/database";
import { isValidMembershipCategory } from "@/lib/data/memberships";
import type {
  CreateMembershipInput,
  Membership,
  MembershipCategory,
  UpdateMembershipInput,
} from "@/types";

function toMembership(row: Tables<"memberships">): Membership {
  const category: MembershipCategory = isValidMembershipCategory(row.category)
    ? row.category
    : "other";

  return {
    id: String(row.id),
    householdId: String(row.household_id),
    storeName: row.store_name,
    category,
    tier: row.tier,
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
      category: input.category,
      tier: (input.tier ?? "").trim(),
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

export async function updateMembership(
  supabase: SupabaseClient<Database>,
  id: number,
  input: UpdateMembershipInput,
): Promise<Membership | null> {
  const update: TablesUpdate<"memberships"> = {};
  if (input.storeName !== undefined) update.store_name = input.storeName.trim();
  if (input.category !== undefined) update.category = input.category;
  if (input.tier !== undefined) update.tier = input.tier.trim();
  if (input.memberName !== undefined) update.member_name = input.memberName.trim();
  if (input.membershipNumber !== undefined) update.membership_number = input.membershipNumber.trim();
  if (input.expirationDate !== undefined) {
    update.expiration_date = input.expirationDate.trim() || null;
  }
  if (input.notes !== undefined) update.notes = input.notes.trim();

  const { data, error } = await supabase
    .from("memberships")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update membership: ${error.message}`);
  }

  return data ? toMembership(data) : null;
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
