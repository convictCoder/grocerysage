import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables, TablesUpdate } from "@/types/database";
import type {
  CreateShoppingItemInput,
  ShoppingItem,
  UpdateShoppingItemInput,
} from "@/types";

function toShoppingItem(row: Tables<"shopping_list_items">): ShoppingItem {
  return {
    id: String(row.id),
    shoppingListId: String(row.shopping_list_id),
    name: row.name,
    quantity: row.quantity,
    store: row.store,
    checked: row.checked,
  };
}

export async function listShoppingItems(
  supabase: SupabaseClient<Database>,
  shoppingListId: number,
): Promise<ShoppingItem[]> {
  const { data, error } = await supabase
    .from("shopping_list_items")
    .select("*")
    .eq("shopping_list_id", shoppingListId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load shopping list: ${error.message}`);
  }

  return (data ?? []).map(toShoppingItem);
}

export async function listUncheckedShoppingItems(
  supabase: SupabaseClient<Database>,
  householdId: number,
): Promise<Array<{ name: string; store: string }>> {
  const { data, error } = await supabase
    .from("shopping_list_items")
    .select("name, store")
    .eq("household_id", householdId)
    .eq("checked", false);

  if (error) {
    throw new Error(`Failed to load unchecked items: ${error.message}`);
  }

  return data ?? [];
}

export async function createShoppingItem(
  supabase: SupabaseClient<Database>,
  householdId: number,
  shoppingListId: number,
  userId: string,
  input: CreateShoppingItemInput,
): Promise<ShoppingItem> {
  const { data, error } = await supabase
    .from("shopping_list_items")
    .insert({
      household_id: householdId,
      shopping_list_id: shoppingListId,
      created_by: userId,
      name: input.name.trim(),
      quantity: input.quantity ?? 1,
      store: (input.store ?? "").trim(),
      checked: false,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`Failed to add shopping item: ${error?.message ?? "unknown error"}`);
  }

  return toShoppingItem(data);
}

export async function updateShoppingItem(
  supabase: SupabaseClient<Database>,
  id: number,
  input: UpdateShoppingItemInput,
): Promise<ShoppingItem | null> {
  const update: TablesUpdate<"shopping_list_items"> = {};
  if (input.quantity !== undefined) update.quantity = input.quantity;
  if (input.store !== undefined) update.store = input.store.trim();
  if (input.checked !== undefined) update.checked = input.checked;

  const { data, error } = await supabase
    .from("shopping_list_items")
    .update(update)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update shopping item: ${error.message}`);
  }

  return data ? toShoppingItem(data) : null;
}

export async function deleteShoppingItem(
  supabase: SupabaseClient<Database>,
  id: number,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("shopping_list_items")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to remove shopping item: ${error.message}`);
  }

  return Boolean(data);
}
