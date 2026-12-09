import type { Deal, Meal, Membership, Recipe, ShoppingItem } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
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
  addMembership: (input: Omit<Membership, "_id" | "createdAt">) =>
    request<Membership>("/api/memberships", { method: "POST", body: JSON.stringify(input) }),
  shoppingList: () => request<ShoppingItem[]>("/api/shopping-list"),
  addShoppingItem: (input: Pick<ShoppingItem, "name" | "quantity" | "store">) =>
    request<ShoppingItem>("/api/shopping-list", { method: "POST", body: JSON.stringify(input) }),
  updateShoppingItem: (id: string, input: Partial<Pick<ShoppingItem, "quantity" | "store" | "checked">>) =>
    request<ShoppingItem>(`/api/shopping-list/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  removeShoppingItem: (id: string) =>
    request<{ message: string }>(`/api/shopping-list/${id}`, { method: "DELETE" }),
  deals: () => request<Deal[]>("/api/deals"),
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
