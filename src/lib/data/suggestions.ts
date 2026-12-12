import { isMembershipActive, normalizeRetailerKey } from "@/lib/data/memberships";
import type { Deal, DealSource, Meal, Membership, Recipe } from "@/types";

export interface RawStoredDeal {
  id: string;
  storeId: string;
  storeName: string;
  retailerKey: string;
  itemName: string;
  price: number;
  regularPrice?: number;
  unit: string;
  savingsLabel: string;
  source: DealSource;
  zipCode?: string;
  syncedAt: string;
  isEditable: boolean;
  requiresMembership: boolean;
  memberBenefit?: string;
}

export function enrichDealsForHousehold(
  storedDeals: RawStoredDeal[],
  shoppingItems: Array<{ name: string; store?: string }>,
  memberships: Array<Pick<Membership, "storeName" | "expirationDate">>,
): Deal[] {
  const activeMembershipMap = new Map<string, string>();
  for (const membership of memberships) {
    if (!isMembershipActive(membership)) continue;
    const key = normalizeRetailerKey(membership.storeName);
    if (key && !activeMembershipMap.has(key)) {
      activeMembershipMap.set(key, membership.storeName);
    }
  }

  const enriched: Deal[] = storedDeals.map((deal) => {
    const matchedMembershipStore = activeMembershipMap.get(deal.retailerKey);
    const membershipUnlocked = Boolean(deal.requiresMembership && matchedMembershipStore);

    const matchesShoppingList =
      shoppingItems.length > 0 &&
      shoppingItems.some((item) => {
        const storeMatches =
          !item.store || normalizeRetailerKey(item.store) === deal.retailerKey;
        const nameMatches =
          item.name.toLowerCase().includes(deal.itemName.toLowerCase()) ||
          deal.itemName.toLowerCase().includes(item.name.toLowerCase());
        return storeMatches && nameMatches;
      });

    return {
      id: deal.id,
      storeId: deal.storeId,
      item: deal.itemName,
      store: deal.storeName,
      price: deal.price,
      regularPrice: deal.regularPrice,
      unit: deal.unit,
      savings: deal.savingsLabel,
      source: deal.source,
      zipCode: deal.zipCode,
      syncedAt: deal.syncedAt,
      isEditable: deal.isEditable,
      requiresMembership: deal.requiresMembership,
      membershipUnlocked,
      matchedMembershipStore: membershipUnlocked ? matchedMembershipStore : undefined,
      memberBenefit: deal.memberBenefit,
      matchesShoppingList,
    };
  });

  // Sort: shopping-list matches & unlocked club deals first, then newest synced.
  return enriched.sort((a, b) => {
    const score = (deal: Deal) => {
      let s = 0;
      if (deal.matchesShoppingList) s += 4;
      if (deal.membershipUnlocked) s += 2;
      if (!deal.requiresMembership) s += 1;
      return s;
    };
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return b.syncedAt.localeCompare(a.syncedAt);
  });
}

export const defaultMealPlan: Meal[] = [
  { day: "Monday", dinner: "Lemon chicken & rice bowls", description: "Bright lemon, fluffy rice, and a side of greens." },
  { day: "Tuesday", dinner: "Spinach and tomato pasta", description: "A quick weeknight pasta with fresh spinach." },
  { day: "Wednesday", dinner: "Veggie fried rice", description: "A flexible one-pan dinner for using up vegetables." },
  { day: "Thursday", dinner: "Sheet-pan chicken & greens", description: "Roasted chicken with a simple seasonal side." },
  { day: "Friday", dinner: "Avocado egg toast", description: "An easy, satisfying breakfast-for-dinner favorite." },
];

export const vegetarianMealPlan: Meal[] = [
  defaultMealPlan[1],
  defaultMealPlan[2],
  { day: "Wednesday", dinner: "Crispy chickpea grain bowls", description: "A hearty bowl with seasoned chickpeas and fresh vegetables." },
  { day: "Thursday", dinner: "Roasted veggie wraps", description: "Warm tortillas filled with colorful roasted vegetables." },
  defaultMealPlan[4],
];

export const mockRecipes: Recipe[] = [
  {
    name: "Lemon chicken & rice bowls",
    time: 30,
    servings: 4,
    ingredients: ["Chicken breast", "Rice", "Lemon", "Spinach", "Olive oil"],
    instructions: [
      "Cook rice according to the package directions.",
      "Season and pan-cook chicken until fully cooked, then slice.",
      "Wilt spinach in the pan and serve everything with lemon.",
    ],
  },
  {
    name: "Spinach and tomato pasta",
    time: 25,
    servings: 4,
    ingredients: ["Pasta", "Spinach", "Tomatoes", "Garlic", "Parmesan"],
    instructions: [
      "Boil pasta until tender and reserve a little cooking water.",
      "Warm garlic and tomatoes in olive oil, then fold in spinach.",
      "Toss with pasta, a splash of cooking water, and parmesan.",
    ],
  },
  {
    name: "Veggie fried rice",
    time: 20,
    servings: 3,
    ingredients: ["Cooked rice", "Eggs", "Carrots", "Peas", "Soy sauce"],
    instructions: [
      "Scramble eggs in a hot skillet and set aside.",
      "Stir-fry the vegetables until tender, then add rice.",
      "Return eggs to the pan, season with soy sauce, and serve.",
    ],
  },
  {
    name: "Sheet-pan chicken & greens",
    time: 35,
    servings: 4,
    ingredients: ["Chicken breast", "Broccoli", "Spinach", "Olive oil", "Lemon"],
    instructions: [
      "Heat oven to 425°F (220°C) and season the chicken and broccoli.",
      "Roast on a sheet pan until the chicken is fully cooked.",
      "Serve with fresh spinach and a squeeze of lemon.",
    ],
  },
  {
    name: "Avocado egg toast",
    time: 15,
    servings: 2,
    ingredients: ["Bread", "Avocado", "Eggs", "Lemon", "Black pepper"],
    instructions: [
      "Toast bread until crisp.",
      "Mash avocado with a squeeze of lemon and pepper.",
      "Top toast with avocado and a cooked egg.",
    ],
  },
  {
    name: "Crispy chickpea grain bowls",
    time: 30,
    servings: 4,
    ingredients: ["Chickpeas", "Rice", "Cucumber", "Tomatoes", "Lemon"],
    instructions: [
      "Cook rice and season chickpeas with olive oil and spices.",
      "Roast chickpeas until crisp while chopping the vegetables.",
      "Serve over rice with vegetables and a squeeze of lemon.",
    ],
  },
  {
    name: "Roasted veggie wraps",
    time: 30,
    servings: 4,
    ingredients: ["Tortillas", "Bell peppers", "Zucchini", "Black beans", "Avocado"],
    instructions: [
      "Slice and roast the peppers and zucchini until tender.",
      "Warm black beans and tortillas.",
      "Fill tortillas with vegetables, beans, and sliced avocado.",
    ],
  },
];

export function generateMealPlan(preferences = ""): Meal[] {
  return preferences.toLowerCase().includes("vegetarian") ? vegetarianMealPlan : defaultMealPlan;
}

export function filterRecipesByMeals(requestedMeals?: string | null): Recipe[] {
  if (!requestedMeals) {
    return mockRecipes;
  }
  const mealNames = new Set(requestedMeals.split("|"));
  return mockRecipes.filter((recipe) => mealNames.has(recipe.name));
}
