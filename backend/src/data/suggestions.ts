export interface DealSuggestion {
  item: string;
  store: string;
  price: number;
  unit: string;
  savings: string;
}

export interface MealSuggestion {
  day: string;
  dinner: string;
  description: string;
}

export interface RecipeSuggestion {
  name: string;
  time: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
}

export const deals: DealSuggestion[] = [
  { item: "Milk", store: "Kroger", price: 3.49, unit: "gallon", savings: "Save 15%" },
  { item: "Eggs", store: "Walmart", price: 2.98, unit: "dozen", savings: "Save 12%" },
  { item: "Bananas", store: "Target", price: 1.29, unit: "bunch", savings: "Save 10%" },
  { item: "Chicken breast", store: "Costco", price: 4.99, unit: "lb", savings: "Save 20%" },
  { item: "Spinach", store: "Kroger", price: 2.00, unit: "bag", savings: "Save 18%" },
  { item: "Avocado", store: "Walmart", price: 0.88, unit: "each", savings: "Save 22%" },
  { item: "Bread", store: "Target", price: 2.49, unit: "loaf", savings: "Save 11%" },
  { item: "Rice", store: "Costco", price: 1.15, unit: "lb", savings: "Save 16%" },
];

export const mealPlan: MealSuggestion[] = [
  { day: "Monday", dinner: "Lemon chicken & rice bowls", description: "Bright lemon, fluffy rice, and a side of greens." },
  { day: "Tuesday", dinner: "Spinach and tomato pasta", description: "A quick weeknight pasta with fresh spinach." },
  { day: "Wednesday", dinner: "Veggie fried rice", description: "A flexible one-pan dinner for using up vegetables." },
  { day: "Thursday", dinner: "Sheet-pan chicken & greens", description: "Roasted chicken with a simple seasonal side." },
  { day: "Friday", dinner: "Avocado egg toast", description: "An easy, satisfying breakfast-for-dinner favorite." },
];

export const vegetarianMealPlan: MealSuggestion[] = [
  mealPlan[1],
  mealPlan[2],
  { day: "Wednesday", dinner: "Crispy chickpea grain bowls", description: "A hearty bowl with seasoned chickpeas and fresh vegetables." },
  { day: "Thursday", dinner: "Roasted veggie wraps", description: "Warm tortillas filled with colorful roasted vegetables." },
  mealPlan[4],
];

export const recipes: RecipeSuggestion[] = [
  {
    name: "Lemon chicken & rice bowls",
    time: 30,
    servings: 4,
    ingredients: ["Chicken breast", "Rice", "Lemon", "Spinach", "Olive oil"],
    instructions: ["Cook rice according to the package directions.", "Season and pan-cook chicken until fully cooked, then slice.", "Wilt spinach in the pan and serve everything with lemon."],
  },
  {
    name: "Spinach and tomato pasta",
    time: 25,
    servings: 4,
    ingredients: ["Pasta", "Spinach", "Tomatoes", "Garlic", "Parmesan"],
    instructions: ["Boil pasta until tender and reserve a little cooking water.", "Warm garlic and tomatoes in olive oil, then fold in spinach.", "Toss with pasta, a splash of cooking water, and parmesan."],
  },
  {
    name: "Veggie fried rice",
    time: 20,
    servings: 3,
    ingredients: ["Cooked rice", "Eggs", "Carrots", "Peas", "Soy sauce"],
    instructions: ["Scramble eggs in a hot skillet and set aside.", "Stir-fry the vegetables until tender, then add rice.", "Return eggs to the pan, season with soy sauce, and serve."],
  },
  {
    name: "Sheet-pan chicken & greens",
    time: 35,
    servings: 4,
    ingredients: ["Chicken breast", "Broccoli", "Spinach", "Olive oil", "Lemon"],
    instructions: ["Heat oven to 425°F (220°C) and season the chicken and broccoli.", "Roast on a sheet pan until the chicken is fully cooked.", "Serve with fresh spinach and a squeeze of lemon."],
  },
  {
    name: "Avocado egg toast",
    time: 15,
    servings: 2,
    ingredients: ["Bread", "Avocado", "Eggs", "Lemon", "Black pepper"],
    instructions: ["Toast bread until crisp.", "Mash avocado with a squeeze of lemon and pepper.", "Top toast with avocado and a cooked egg."],
  },
  {
    name: "Crispy chickpea grain bowls",
    time: 30,
    servings: 4,
    ingredients: ["Chickpeas", "Rice", "Cucumber", "Tomatoes", "Lemon"],
    instructions: ["Cook rice and season chickpeas with olive oil and spices.", "Roast chickpeas until crisp while chopping the vegetables.", "Serve over rice with vegetables and a squeeze of lemon."],
  },
  {
    name: "Roasted veggie wraps",
    time: 30,
    servings: 4,
    ingredients: ["Tortillas", "Bell peppers", "Zucchini", "Black beans", "Avocado"],
    instructions: ["Slice and roast the peppers and zucchini until tender.", "Warm black beans and tortillas.", "Fill tortillas with vegetables, beans, and sliced avocado."],
  },
];
