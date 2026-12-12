export interface HouseholdSummary {
  id: number;
  name: string;
  role: "owner" | "admin" | "member";
  defaultListId: number;
}

export interface Membership {
  id: string;
  householdId: string;
  storeName: string;
  memberName: string;
  membershipNumber: string;
  expirationDate?: string;
  notes?: string;
  createdAt: string;
}

export interface CreateMembershipInput {
  storeName: string;
  memberName: string;
  membershipNumber: string;
  expirationDate?: string;
  notes?: string;
}

export interface ShoppingItem {
  id: string;
  shoppingListId: string;
  name: string;
  quantity: number;
  store?: string;
  checked: boolean;
}

export interface CreateShoppingItemInput {
  name: string;
  quantity?: number;
  store?: string;
}

export interface UpdateShoppingItemInput {
  quantity?: number;
  store?: string;
  checked?: boolean;
}

export interface Deal {
  item: string;
  store: string;
  price: number;
  unit: string;
  savings: string;
}

export interface Meal {
  day: string;
  dinner: string;
  description: string;
}

export interface Recipe {
  name: string;
  time: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
}
