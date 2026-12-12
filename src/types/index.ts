export type MembershipCategory =
  | "warehouse_club"
  | "grocery_loyalty"
  | "delivery_plan"
  | "other";

export type DealSource = "kroger_api" | "manual" | "seed";

export interface HouseholdSummary {
  id: number;
  name: string;
  role: "owner" | "admin" | "member";
  defaultListId: number;
}

export interface StoreOption {
  id: string;
  slug: string;
  name: string;
  category: MembershipCategory;
  retailerKey: string;
  requiresMembership: boolean;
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
  id: string;
  storeId: string;
  item: string;
  store: string;
  price: number;
  regularPrice?: number;
  unit: string;
  savings: string;
  source: DealSource;
  zipCode?: string;
  syncedAt: string;
  isEditable: boolean;
  requiresMembership: boolean;
  membershipUnlocked: boolean;
  matchedMembershipStore?: string;
  memberBenefit?: string;
  matchesShoppingList: boolean;
}

export interface CreateDealInput {
  storeId: string;
  itemName: string;
  price: number;
  regularPrice?: number;
  unit?: string;
  requiresMembership?: boolean;
  memberBenefit?: string;
  zipCode?: string;
}

export interface DealsResponse {
  deals: Deal[];
  stores: StoreOption[];
  activeMemberships: Array<{
    id: string;
    storeName: string;
    category: MembershipCategory;
    tier?: string;
  }>;
  unlockedCount: number;
  lockedClubCount: number;
  krogerConfigured: boolean;
}

export interface SyncDealsResponse {
  provider: string;
  locationLabel?: string;
  syncedCount: number;
  termsSearched: string[];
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
