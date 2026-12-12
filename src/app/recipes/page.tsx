"use client";

import { useEffect, useState } from "react";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import type { Recipe } from "@/types";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const requestedMeals = new URLSearchParams(window.location.search).get("meals");
    const mealNames = requestedMeals ? requestedMeals.split("|") : undefined;
    api.recipes(mealNames).then(setRecipes).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : "Could not load recipes.");
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeading title="Recipes for the week" description="Easy starter recipes to pair with the sample dinner plan. Recipe data is mocked in the API for now." />
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      {loading ? <p className="text-slate-500">Loading recipes...</p> : (
        <div className="grid gap-5 md:grid-cols-2">
          {recipes.map((recipe) => (
            <article key={recipe.name} className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-xl font-bold">{recipe.name}</h2>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{recipe.time} min · serves {recipe.servings}</span>
              </div>
              <h3 className="mt-5 text-sm font-bold text-slate-800">Ingredients</h3>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-slate-600">{recipe.ingredients.map((ingredient) => <li key={ingredient}>· {ingredient}</li>)}</ul>
              <h3 className="mt-5 text-sm font-bold text-slate-800">Method</h3>
              <ol className="mt-2 space-y-2 text-sm leading-6 text-slate-600">{recipe.instructions.map((step, index) => <li key={step}><span className="mr-2 font-bold text-emerald-700">{index + 1}.</span>{step}</li>)}</ol>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
