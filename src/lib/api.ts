import type {
  CreateDealInput,
  CreateMembershipInput,
  CreateShoppingItemInput,
  DealsResponse,
  Meal,
  Membership,
  Recipe,
  ShoppingItem,
  SyncDealsResponse,
  UpdateMembershipInput,
  UpdateShoppingItemInput,
} from "@/types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(result?.error ?? `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  memberships: () => request<Membership[]>("/api/memberships"),
  addMembership: (input: CreateMembershipInput) =>
    request<Membership>("/api/memberships", { method: "POST", body: JSON.stringify(input) }),
  updateMembership: (id: string, input: UpdateMembershipInput) =>
    request<Membership>(`/api/memberships/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  removeMembership: (id: string) =>
    request<{ message: string }>(`/api/memberships/${id}`, { method: "DELETE" }),
  shoppingList: () => request<ShoppingItem[]>("/api/shopping-list"),
  addShoppingItem: (input: CreateShoppingItemInput) =>
    request<ShoppingItem>("/api/shopping-list", { method: "POST", body: JSON.stringify(input) }),
  updateShoppingItem: (id: string, input: UpdateShoppingItemInput) =>
    request<ShoppingItem>(`/api/shopping-list/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  removeShoppingItem: (id: string) =>
    request<{ message: string }>(`/api/shopping-list/${id}`, { method: "DELETE" }),
  deals: () => request<DealsResponse>("/api/deals"),
  addDeal: (input: CreateDealInput) =>
    request<{ id: string }>("/api/deals", { method: "POST", body: JSON.stringify(input) }),
  removeDeal: (id: string) =>
    request<{ message: string }>(`/api/deals/${id}`, { method: "DELETE" }),
  syncKrogerDeals: (zipCode: string) =>
    request<SyncDealsResponse>("/api/deals/sync", {
      method: "POST",
      body: JSON.stringify({ zipCode }),
    }),
  mealPlan: (preferences?: string) =>
    request<Meal[]>("/api/meal-plan", {
      method: "POST",
      body: JSON.stringify({ preferences }),
    }),
  recipes: (mealNames?: string[]) => {
    const query = mealNames?.length ? `?meals=${encodeURIComponent(mealNames.join("|"))}` : "";
    return request<Recipe[]>(`/api/recipes${query}`);
  },
};
