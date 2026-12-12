import { isMembershipActive, normalizeRetailerKey } from "@/lib/data/memberships";
import type { Deal, Meal, Membership, Recipe } from "@/types";

interface BaseDeal {
  item: string;
  store: string;
  price: number;
  regularPrice?: number;
  unit: string;
  savings: string;
  requiresMembership: boolean;
  memberBenefit?: string;
}

export const mockDeals: BaseDeal[] = [
  {
    item: "Chicken breast",
    store: "Costco",
    price: 3.99,
    regularPrice: 4.99,
    unit: "lb",
    savings: "Save 20%",
    requiresMembership: true,
    memberBenefit: "Costco club member price",
  },
  {
    item: "Rice",
    store: "Costco",
    price: 0.95,
    regularPrice: 1.15,
    unit: "lb",
    savings: "Save 17%",
    requiresMembership: true,
    memberBenefit: "Kirkland bulk club savings",
  },
  {
    item: "Eggs",
    store: "Sam's Club",
    price: 2.48,
    regularPrice: 3.18,
    unit: "dozen",
    savings: "Save 22%",
    requiresMembership: true,
    memberBenefit: "Sam's Club instant savings",
  },
  {
    item: "Olive oil",
    store: "BJ's Wholesale Club",
    price: 8.99,
    regularPrice: 11.49,
    unit: "bottle",
    savings: "Save 22%",
    requiresMembership: true,
    memberBenefit: "BJ's clipless club coupon",
  },
  {
    item: "Milk",
    store: "Kroger",
    price: 3.19,
    regularPrice: 3.79,
    unit: "gallon",
    savings: "Save 16%",
    requiresMembership: true,
    memberBenefit: "Kroger Plus digital deal",
  },
  {
    item: "Spinach",
    store: "Kroger",
    price: 2.0,
    regularPrice: 2.49,
    unit: "bag",
    savings: "Save 20%",
    requiresMembership: false,
  },
  {
    item: "Avocado",
    store: "Walmart",
    price: 0.88,
    regularPrice: 1.12,
    unit: "each",
    savings: "Save 21%",
    requiresMembership: true,
    memberBenefit: "Walmart+ member rollback",
  },
  {
    item: "Eggs",
    store: "Walmart",
    price: 2.98,
    unit: "dozen",
    savings: "Save 12%",
    requiresMembership: false,
  },
  {
    item: "Bananas",
    store: "Target",
    price: 1.19,
    regularPrice: 1.39,
    unit: "bunch",
    savings: "Save 14%",
    requiresMembership: true,
    memberBenefit: "Target Circle member offer",
  },
  {
    item: "Bread",
    store: "Target",
    price: 2.49,
    unit: "loaf",
    savings: "Save 11%",
    requiresMembership: false,
  },
];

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

export function matchDealsForItems(
  items: Array<{ name: string; store?: string }>,
  memberships: Array<Pick<Membership, "storeName" | "expirationDate">> = [],
): Deal[] {
  const activeMembershipMap = new Map<string, string>();
  for (const membership of memberships) {
    if (!isMembershipActive(membership)) continue;
    const key = normalizeRetailerKey(membership.storeName);
    if (key && !activeMembershipMap.has(key)) {
      activeMembershipMap.set(key, membership.storeName);
    }
  }

  const filtered =
    items.length === 0
      ? mockDeals
      : mockDeals.filter((deal) =>
          items.some((item) => {
            const storeMatches =
              !item.store ||
              normalizeRetailerKey(item.store) === normalizeRetailerKey(deal.store);
            const nameMatches =
              item.name.toLowerCase().includes(deal.item.toLowerCase()) ||
              deal.item.toLowerCase().includes(item.name.toLowerCase());
            return storeMatches && nameMatches;
          }),
        );

  const enriched: Deal[] = filtered.map((deal) => {
    const matchedMembershipStore = activeMembershipMap.get(normalizeRetailerKey(deal.store));
    const membershipUnlocked = Boolean(deal.requiresMembership && matchedMembershipStore);
    return {
      ...deal,
      membershipUnlocked,
      matchedMembershipStore: membershipUnlocked ? matchedMembershipStore : undefined,
    };
  });

  // Sort unlocked club deals first, then regular deals, then locked member-only deals.
  return enriched.sort((a, b) => {
    const rank = (deal: Deal) => {
      if (deal.membershipUnlocked) return 0;
      if (!deal.requiresMembership) return 1;
      return 2;
    };
    return rank(a) - rank(b);
  });
}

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
