"use client";

import { useState } from "react";
import Link from "next/link";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import type { Meal } from "@/types";

export default function MealPlanPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [preferences, setPreferences] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function generatePlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      setMeals(await api.mealPlan(preferences));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not generate a meal plan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeading title="A week of dinner ideas" description="Generate a simple starter plan, then visit Recipes for ingredients and cooking steps." />
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      <form onSubmit={generatePlan} className="mb-8 flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:flex-row sm:items-end">
        <label className="flex-1 text-sm font-medium text-slate-700">Food preferences <span className="font-normal text-slate-400">(optional)</span>
          <input value={preferences} onChange={(event) => setPreferences(event.target.value)} maxLength={200} placeholder="Type vegetarian for meat-free ideas" className="form-field mt-1.5" />
        </label>
        <button disabled={loading} className="rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">{loading ? "Planning..." : "Generate meal plan"}</button>
      </form>
      {meals.length > 0 && (
        <>
          <div className="mb-5">
            <Link href={`/recipes?meals=${encodeURIComponent(meals.map((meal) => meal.dinner).join("|"))}`} className="inline-flex rounded-xl border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">
              See recipes for this plan
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {meals.map((meal) => (
              <article key={meal.day} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">{meal.day}</p>
                <h2 className="mt-3 text-lg font-bold">{meal.dinner}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{meal.description}</p>
              </article>
            ))}
          </div>
        </>
      )}
      {!meals.length && <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-slate-500">Your weekly dinner ideas will appear here.</div>}
    </div>
  );
}
