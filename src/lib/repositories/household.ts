import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import type { HouseholdSummary } from "@/types";

export async function getActiveHouseholdContext(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<HouseholdSummary> {
  const { data: membership, error: membershipError } = await supabase
    .from("household_members")
    .select("household_id, role, households(id, name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    throw new Error(`Failed to load household: ${membershipError.message}`);
  }

  if (!membership || !membership.households) {
    throw new Error("No household is associated with this account yet.");
  }

  const household = Array.isArray(membership.households)
    ? membership.households[0]
    : membership.households;

  const { data: existingList, error: listError } = await supabase
    .from("shopping_lists")
    .select("id")
    .eq("household_id", household.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (listError) {
    throw new Error(`Failed to load shopping list: ${listError.message}`);
  }

  let defaultListId = existingList?.id;
  if (!defaultListId) {
    const { data: createdList, error: createListError } = await supabase
      .from("shopping_lists")
      .insert({
        household_id: household.id,
        name: "Weekly Groceries",
        is_default: true,
        created_by: userId,
      })
      .select("id")
      .single();

    if (createListError || !createdList) {
      throw new Error(`Failed to initialize default shopping list: ${createListError?.message ?? "unknown error"}`);
    }
    defaultListId = createdList.id;
  }

  return {
    id: household.id,
    name: household.name,
    role: membership.role as HouseholdSummary["role"],
    defaultListId,
  };
}
