import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { isValidMembershipCategory } from "@/lib/data/memberships";
import type { RawStoredDeal } from "@/lib/data/suggestions";
import type { ProviderDealCandidate } from "@/lib/providers/deals/types";
import type { CreateDealInput, DealSource, MembershipCategory, StoreOption } from "@/types";

function computeSavingsLabel(price: number, regularPrice?: number): string {
  if (regularPrice && regularPrice > price) {
    const pct = Math.round(((regularPrice - price) / regularPrice) * 100);
    if (pct > 0) return `Save ${pct}%`;
  }
  return "Logged live price";
}

export async function listStores(supabase: SupabaseClient<Database>): Promise<StoreOption[]> {
  const { data, error } = await supabase
    .from("stores")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(`Failed to load stores: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    slug: row.slug,
    name: row.name,
    category: isValidMembershipCategory(row.category)
      ? (row.category as MembershipCategory)
      : "other",
    retailerKey: row.retailer_key,
    requiresMembership: row.requires_membership,
  }));
}

export async function listHouseholdDeals(
  supabase: SupabaseClient<Database>,
): Promise<RawStoredDeal[]> {
  const { data, error } = await supabase
    .from("deals")
    .select(
      "id, household_id, store_id, item_name, price, regular_price, unit, savings_label, source, zip_code, synced_at, requires_membership, member_benefit, stores(name, retailer_key)",
    )
    .order("synced_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load deals: ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const store = Array.isArray(row.stores) ? row.stores[0] : row.stores;
    return {
      id: String(row.id),
      storeId: String(row.store_id),
      storeName: store?.name ?? "Store",
      retailerKey: store?.retailer_key ?? "",
      itemName: row.item_name,
      price: Number(row.price),
      regularPrice: row.regular_price != null ? Number(row.regular_price) : undefined,
      unit: row.unit,
      savingsLabel: row.savings_label,
      source: row.source as DealSource,
      zipCode: row.zip_code || undefined,
      syncedAt: row.synced_at,
      isEditable: row.household_id !== null,
      requiresMembership: row.requires_membership,
      memberBenefit: row.member_benefit || undefined,
    };
  });
}

export async function createManualDeal(
  supabase: SupabaseClient<Database>,
  householdId: number,
  userId: string,
  input: CreateDealInput,
): Promise<string> {
  const storeId = Number(input.storeId);
  const savingsLabel = computeSavingsLabel(input.price, input.regularPrice);

  const { data: created, error } = await supabase
    .from("deals")
    .insert({
      household_id: householdId,
      store_id: storeId,
      created_by: userId,
      source: "manual",
      item_name: input.itemName.trim(),
      price: Number(input.price.toFixed(2)),
      regular_price: input.regularPrice ? Number(input.regularPrice.toFixed(2)) : null,
      unit: (input.unit?.trim() || "each").slice(0, 40),
      savings_label: savingsLabel,
      requires_membership: Boolean(input.requiresMembership),
      member_benefit: (input.memberBenefit ?? "").trim(),
      zip_code: (input.zipCode ?? "").trim(),
      synced_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !created) {
    throw new Error(`Failed to save deal: ${error?.message ?? "unknown error"}`);
  }

  await supabase.from("price_history").insert({
    household_id: householdId,
    store_id: storeId,
    deal_id: created.id,
    item_name: input.itemName.trim(),
    price: Number(input.price.toFixed(2)),
    regular_price: input.regularPrice ? Number(input.regularPrice.toFixed(2)) : null,
    source: "manual",
  });

  return String(created.id);
}

export async function upsertSyncedDeals(
  supabase: SupabaseClient<Database>,
  householdId: number,
  userId: string,
  candidates: ProviderDealCandidate[],
): Promise<number> {
  if (candidates.length === 0) return 0;

  const stores = await listStores(supabase);
  const storeIdBySlug = new Map(stores.map((store) => [store.slug, Number(store.id)]));

  const now = new Date().toISOString();
  let syncedCount = 0;

  for (const candidate of candidates) {
    const storeId = storeIdBySlug.get(candidate.storeSlug);
    if (!storeId) continue;

    // Update existing synced deal for (household_id, external_id) or insert new
    const { data: existing } = await supabase
      .from("deals")
      .select("id")
      .eq("household_id", householdId)
      .eq("external_id", candidate.externalId)
      .maybeSingle();

    let dealId: number | null = null;

    if (existing) {
      const { data: updated, error } = await supabase
        .from("deals")
        .update({
          item_name: candidate.itemName,
          price: candidate.price,
          regular_price: candidate.regularPrice ?? null,
          unit: candidate.unit,
          savings_label: candidate.savingsLabel,
          requires_membership: candidate.requiresMembership,
          member_benefit: candidate.memberBenefit,
          zip_code: candidate.zipCode,
          synced_at: now,
        })
        .eq("id", existing.id)
        .select("id")
        .single();

      if (!error && updated) {
        dealId = updated.id;
        syncedCount += 1;
      }
    } else {
      const { data: inserted, error } = await supabase
        .from("deals")
        .insert({
          household_id: householdId,
          store_id: storeId,
          created_by: userId,
          external_id: candidate.externalId,
          source: candidate.source,
          item_name: candidate.itemName,
          price: candidate.price,
          regular_price: candidate.regularPrice ?? null,
          unit: candidate.unit,
          savings_label: candidate.savingsLabel,
          requires_membership: candidate.requiresMembership,
          member_benefit: candidate.memberBenefit,
          zip_code: candidate.zipCode,
          synced_at: now,
        })
        .select("id")
        .single();

      if (!error && inserted) {
        dealId = inserted.id;
        syncedCount += 1;
      }
    }

    if (dealId) {
      await supabase.from("price_history").insert({
        household_id: householdId,
        store_id: storeId,
        deal_id: dealId,
        item_name: candidate.itemName,
        price: candidate.price,
        regular_price: candidate.regularPrice ?? null,
        source: candidate.source,
      });
    }
  }

  return syncedCount;
}

export async function deleteDeal(
  supabase: SupabaseClient<Database>,
  id: number,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("deals")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to remove deal: ${error.message}`);
  }

  return Boolean(data);
}
