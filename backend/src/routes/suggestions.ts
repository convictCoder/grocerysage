import { Router } from "express";
import { deals, mealPlan, recipes, vegetarianMealPlan } from "../data/suggestions";
import { asyncHandler } from "../lib/async-handler";
import { ShoppingItem } from "../models/shopping-item";

export const dealsRouter = Router();
export const mealPlanRouter = Router();
export const recipesRouter = Router();

dealsRouter.get("/", asyncHandler(async (_request, response) => {
  const items = await ShoppingItem.find({ checked: false }).select("name store").lean();
  const matchingDeals = items.length
    ? deals.filter((deal) => items.some((item) =>
      (!item.store || item.store.toLowerCase() === deal.store.toLowerCase()) &&
      (item.name.toLowerCase().includes(deal.item.toLowerCase()) ||
        deal.item.toLowerCase().includes(item.name.toLowerCase())),
    ))
    : deals;
  response.json(matchingDeals);
}));

mealPlanRouter.post("/", asyncHandler(async (request, response) => {
  const { preferences = "" } = request.body ?? {};
  if (typeof preferences !== "string") {
    response.status(400).json({ error: "Preferences must be text." });
    return;
  }
  response.json(preferences.toLowerCase().includes("vegetarian") ? vegetarianMealPlan : mealPlan);
}));

recipesRouter.get("/", asyncHandler(async (request, response) => {
  const requestedMeals = request.query.meals;
  if (requestedMeals === undefined) {
    response.json(recipes);
    return;
  }
  if (typeof requestedMeals !== "string") {
    response.status(400).json({ error: "Meal names must be provided as text." });
    return;
  }
  const mealNames = new Set(requestedMeals.split("|"));
  response.json(recipes.filter((recipe) => mealNames.has(recipe.name)));
}));
