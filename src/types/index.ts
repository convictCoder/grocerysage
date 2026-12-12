export type MembershipCategory =
  | "warehouse_club"
  | "grocery_loyalty"
  | "delivery_plan"
  | "other";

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
  category: MembershipCategory;
  tier?: string;
  memberName: string;
  membershipNumber: string;
  expirationDate?: string;
  notes?: string;
  createdAt: string;
}

export interface CreateMembershipInput {
  storeName: string;
  category: MembershipCategory;
  tier?: string;
  memberName: string;
  membershipNumber: string;
  expirationDate?: string;
  notes?: string;
}

export interface UpdateMembershipInput {
  storeName?: string;
  category?: MembershipCategory;
  tier?: string;
  memberName?: string;
  membershipNumber?: string;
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
  regularPrice?: number;
  unit: string;
  savings: string;
  requiresMembership: boolean;
  membershipUnlocked: boolean;
  matchedMembershipStore?: string;
  memberBenefit?: string;
}

export interface DealsResponse {
  deals: Deal[];
  activeMemberships: Array<{
    id: string;
    storeName: string;
    category: MembershipCategory;
    tier?: string;
  }>;
  unlockedCount: number;
  lockedClubCount: number;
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
