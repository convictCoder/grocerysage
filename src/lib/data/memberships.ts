import type { Membership, MembershipCategory } from "@/types";

export const MEMBERSHIP_CATEGORIES: ReadonlyArray<{
  value: MembershipCategory;
  label: string;
  shortLabel: string;
}> = [
  { value: "warehouse_club", label: "Warehouse Club", shortLabel: "Warehouse clubs" },
  { value: "grocery_loyalty", label: "Grocery Loyalty", shortLabel: "Grocery loyalty" },
  { value: "delivery_plan", label: "Delivery & Perks Plan", shortLabel: "Delivery plans" },
  { value: "other", label: "Other", shortLabel: "Other" },
];

export const VALID_MEMBERSHIP_CATEGORIES = new Set<MembershipCategory>(
  MEMBERSHIP_CATEGORIES.map((category) => category.value),
);

export interface StorePreset {
  name: string;
  defaultCategory: MembershipCategory;
  tierSuggestions: string[];
  /** Canonical store token used when matching deals. */
  dealStoreKey: string;
}

export const STORE_PRESETS: ReadonlyArray<StorePreset> = [
  { name: "Costco", defaultCategory: "warehouse_club", tierSuggestions: ["Gold Star", "Executive"], dealStoreKey: "costco" },
  { name: "Sam's Club", defaultCategory: "warehouse_club", tierSuggestions: ["Club", "Plus"], dealStoreKey: "sam's club" },
  { name: "BJ's Wholesale Club", defaultCategory: "warehouse_club", tierSuggestions: ["The Club Card", "The Club+ Card"], dealStoreKey: "bj's" },
  { name: "Kroger", defaultCategory: "grocery_loyalty", tierSuggestions: ["Plus Shopper's Card", "Kroger Boost"], dealStoreKey: "kroger" },
  { name: "Walmart+", defaultCategory: "delivery_plan", tierSuggestions: ["Monthly", "Annual"], dealStoreKey: "walmart" },
  { name: "Walmart", defaultCategory: "grocery_loyalty", tierSuggestions: ["Walmart+"], dealStoreKey: "walmart" },
  { name: "Target Circle 360", defaultCategory: "delivery_plan", tierSuggestions: ["Circle", "Circle 360"], dealStoreKey: "target" },
  { name: "Target", defaultCategory: "grocery_loyalty", tierSuggestions: ["Target Circle", "Circle 360"], dealStoreKey: "target" },
  { name: "Amazon Prime / Whole Foods", defaultCategory: "delivery_plan", tierSuggestions: ["Prime"], dealStoreKey: "whole foods" },
  { name: "Safeway / Albertsons", defaultCategory: "grocery_loyalty", tierSuggestions: ["for U", "FreshPass"], dealStoreKey: "safeway" },
  { name: "Aldi", defaultCategory: "grocery_loyalty", tierSuggestions: [], dealStoreKey: "aldi" },
  { name: "Other", defaultCategory: "other", tierSuggestions: [], dealStoreKey: "" },
];

export function isValidMembershipCategory(value: unknown): value is MembershipCategory {
  return typeof value === "string" && VALID_MEMBERSHIP_CATEGORIES.has(value as MembershipCategory);
}

export function getCategoryLabel(category: MembershipCategory): string {
  return MEMBERSHIP_CATEGORIES.find((item) => item.value === category)?.label ?? "Other";
}

export function getStorePreset(storeName: string): StorePreset | undefined {
  return STORE_PRESETS.find((preset) => preset.name.toLowerCase() === storeName.trim().toLowerCase());
}

/**
 * Normalizes a membership or deal store name to a common retailer key
 * (e.g., "Walmart+" -> "walmart", "Target Circle 360" -> "target", "BJ's Wholesale Club" -> "bj's").
 */
export function normalizeRetailerKey(storeName: string): string {
  const trimmed = storeName.trim().toLowerCase();
  const preset = STORE_PRESETS.find((item) => item.name.toLowerCase() === trimmed);
  if (preset && preset.dealStoreKey) {
    return preset.dealStoreKey;
  }
  if (trimmed.includes("walmart")) return "walmart";
  if (trimmed.includes("target")) return "target";
  if (trimmed.includes("kroger")) return "kroger";
  if (trimmed.includes("costco")) return "costco";
  if (trimmed.includes("sam's") || trimmed.includes("sams")) return "sam's club";
  if (trimmed.includes("bj's") || trimmed.includes("bjs")) return "bj's";
  if (trimmed.includes("whole foods") || trimmed.includes("prime")) return "whole foods";
  if (trimmed.includes("safeway") || trimmed.includes("albertsons")) return "safeway";
  return trimmed;
}

export type MembershipExpirationStatus = "active" | "expiring_soon" | "expired";

export function getMembershipExpirationStatus(
  expirationDate?: string,
  now = new Date(),
): MembershipExpirationStatus {
  if (!expirationDate) return "active";
  const parsed = new Date(`${expirationDate}T23:59:59`);
  if (Number.isNaN(parsed.getTime())) return "active";

  const diffMs = parsed.getTime() - now.getTime();
  if (diffMs < 0) return "expired";

  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  if (diffMs <= thirtyDaysMs) return "expiring_soon";

  return "active";
}

export function isMembershipActive(membership: Pick<Membership, "expirationDate">, now = new Date()): boolean {
  return getMembershipExpirationStatus(membership.expirationDate, now) !== "expired";
}
