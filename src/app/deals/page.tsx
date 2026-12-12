"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import type { DealsResponse } from "@/types";

type DealFilter = "all" | "unlocked" | "list_matches" | "locked";

export default function DealsPage() {
  const [data, setData] = useState<DealsResponse | null>(null);
  const [filter, setFilter] = useState<DealFilter>("all");
  const [zipCode, setZipCode] = useState("");
  const [syncing, setSyncing] = useState(false);

  const [showLogForm, setShowLogForm] = useState(false);
  const [storeId, setStoreId] = useState("");
  const [itemName, setItemName] = useState("");
  const [price, setPrice] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [unit, setUnit] = useState("each");
  const [requiresMembership, setRequiresMembership] = useState(true);
  const [memberBenefit, setMemberBenefit] = useState("");
  const [savingDeal, setSavingDeal] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDeals = useCallback(async () => {
    try {
      const response = await api.deals();
      setData(response);
      setStoreId((current) => current || response.stores[0]?.id || "");
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load deals.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDeals();
  }, [loadDeals]);

  const listMatchCount = useMemo(
    () => (data?.deals ?? []).filter((deal) => deal.matchesShoppingList).length,
    [data],
  );

  const filteredDeals = useMemo(() => {
    const deals = data?.deals ?? [];
    if (filter === "unlocked") return deals.filter((deal) => deal.membershipUnlocked);
    if (filter === "list_matches") return deals.filter((deal) => deal.matchesShoppingList);
    if (filter === "locked") {
      return deals.filter((deal) => deal.requiresMembership && !deal.membershipUnlocked);
    }
    return deals;
  }, [data, filter]);

  async function handleSyncKroger(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSyncing(true);
    setError("");
    setNotice("");
    try {
      const result = await api.syncKrogerDeals(zipCode.trim());
      setNotice(
        `Synced ${result.syncedCount} live prices from ${result.locationLabel ?? result.provider}.`,
      );
      await loadDeals();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sync Kroger prices.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleLogDeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingDeal(true);
    setError("");
    setNotice("");
    try {
      const parsedPrice = Number(price);
      const parsedRegular = regularPrice.trim() ? Number(regularPrice) : undefined;
      await api.addDeal({
        storeId,
        itemName,
        price: parsedPrice,
        regularPrice: parsedRegular,
        unit,
        requiresMembership,
        memberBenefit,
        zipCode: zipCode.trim(),
      });
      setItemName("");
      setPrice("");
      setRegularPrice("");
      setUnit("each");
      setMemberBenefit("");
      setShowLogForm(false);
      setNotice("Saved live deal to your household price tracker.");
      await loadDeals();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save deal.");
    } finally {
      setSavingDeal(false);
    }
  }

  async function handleDeleteDeal(id: string) {
    setError("");
    setNotice("");
    try {
      await api.removeDeal(id);
      await loadDeals();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not remove deal.");
    }
  }

  function handleStoreSelect(nextStoreId: string) {
    setStoreId(nextStoreId);
    const store = data?.stores.find((item) => item.id === nextStoreId);
    if (store) {
      setRequiresMembership(store.requiresMembership);
    }
  }

  return (
    <div>
      <PageHeading
        title="Live deals & club prices"
        description="Backed by Supabase PostgreSQL—sync real local Kroger prices by ZIP code or log live Costco, Sam's Club, and store deals for your household."
      />

      {error && (
        <div className="mb-5">
          <Notice>{error}</Notice>
        </div>
      )}
      {notice && (
        <div className="mb-5">
          <Notice kind="success">{notice}</Notice>
        </div>
      )}

      {!loading && data && (
        <div className="mb-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  {data.activeMemberships.length === 0
                    ? "No active club memberships saved yet"
                    : `${data.activeMemberships.length} active ${data.activeMemberships.length === 1 ? "membership" : "memberships"} unlocking ${data.unlockedCount} club ${data.unlockedCount === 1 ? "deal" : "deals"}`}
                </p>
                <p className="mt-1 text-sm text-emerald-900/80">
                  {data.activeMemberships.length === 0
                    ? "Add Costco, Sam's Club, Kroger, Walmart+, or Target Circle to highlight member-only discounts."
                    : "Active memberships automatically highlight member-only prices below."}
                </p>
                {data.activeMemberships.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {data.activeMemberships.map((membership) => (
                      <span
                        key={membership.id}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-900 ring-1 ring-emerald-200"
                      >
                        {membership.storeName}
                        {membership.tier ? ` · ${membership.tier}` : ""}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <Link
                href="/membership"
                className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Manage memberships
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900">Sync live Kroger prices</p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  data.krogerConfigured
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {data.krogerConfigured ? "API connected" : "Needs API key"}
              </span>
            </div>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {data.krogerConfigured
                ? "Pulls real-time store prices for your unchecked shopping list items."
                : "Set KROGER_CLIENT_ID and KROGER_CLIENT_SECRET in .env.local (free at developer.kroger.com)."}
            </p>
            <form onSubmit={handleSyncKroger} className="mt-3 flex gap-2">
              <label className="sr-only" htmlFor="kroger-zip">
                ZIP code
              </label>
              <input
                id="kroger-zip"
                type="text"
                inputMode="numeric"
                pattern="\d{5}"
                maxLength={5}
                required
                value={zipCode}
                onChange={(event) => setZipCode(event.target.value)}
                placeholder="5-digit ZIP (e.g. 98101)"
                className="form-field flex-1"
              />
              <button
                type="submit"
                disabled={syncing || !data.krogerConfigured}
                className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
              >
                {syncing ? "Syncing..." : "Sync live"}
              </button>
            </form>
          </section>
        </div>
      )}

      {!loading && data && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === "all"
                  ? "bg-emerald-800 text-white"
                  : "border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              All live deals ({data.deals.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unlocked")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === "unlocked"
                  ? "bg-emerald-800 text-white"
                  : "border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              Unlocked by your clubs ({data.unlockedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("list_matches")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === "list_matches"
                  ? "bg-emerald-800 text-white"
                  : "border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              Matches shopping list ({listMatchCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("locked")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === "locked"
                  ? "bg-emerald-800 text-white"
                  : "border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50"
              }`}
            >
              Other member deals ({data.lockedClubCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowLogForm((open) => !open)}
            className="rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 shadow-xs transition hover:bg-emerald-50"
          >
            {showLogForm ? "Close form" : "+ Log a live store deal"}
          </button>
        </div>
      )}

      {showLogForm && data && (
        <form
          onSubmit={handleLogDeal}
          className="mb-6 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm"
        >
          <h2 className="mb-4 text-base font-bold text-slate-900">
            Log a live store or warehouse club deal
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-xs font-semibold text-slate-700">
              Store
              <select
                value={storeId}
                onChange={(event) => handleStoreSelect(event.target.value)}
                required
                className="form-field mt-1"
              >
                {data.stores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Item name
              <input
                type="text"
                required
                maxLength={160}
                value={itemName}
                onChange={(event) => setItemName(event.target.value)}
                placeholder="e.g. Organic chicken breast"
                className="form-field mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Sale / Club price ($)
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="3.99"
                className="form-field mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Regular price ($) <span className="font-normal text-slate-400">(optional)</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={regularPrice}
                onChange={(event) => setRegularPrice(event.target.value)}
                placeholder="4.99"
                className="form-field mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Unit / Size
              <input
                type="text"
                maxLength={40}
                value={unit}
                onChange={(event) => setUnit(event.target.value)}
                placeholder="lb, gallon, 24 ct"
                className="form-field mt-1"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 sm:col-span-2">
              Member note <span className="font-normal text-slate-400">(optional)</span>
              <input
                type="text"
                maxLength={160}
                value={memberBenefit}
                onChange={(event) => setMemberBenefit(event.target.value)}
                placeholder="e.g. Costco Instant Savings through Sunday"
                className="form-field mt-1"
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={requiresMembership}
                onChange={(event) => setRequiresMembership(event.target.checked)}
                className="size-4 accent-emerald-700"
              />
              Member-only club price
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={savingDeal}
              className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
            >
              {savingDeal ? "Saving..." : "Save live deal"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-slate-500">Loading live deals from Supabase...</p>
      ) : filteredDeals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center">
          <p className="font-semibold text-slate-800">
            {data?.deals.length === 0
              ? "No live deals synced or logged yet"
              : "No deals match this filter"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {data?.deals.length === 0
              ? "Sync real Kroger prices by ZIP code above, or log a live Costco, Sam's Club, or store deal to start tracking household prices."
              : "Try switching filter tabs or logging a new deal."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="grid grid-cols-[1.3fr_1fr_auto] gap-4 bg-emerald-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-emerald-900 sm:grid-cols-[1.4fr_0.9fr_0.9fr_1.2fr_auto]">
            <span>Item</span>
            <span>Store</span>
            <span>Price</span>
            <span className="hidden sm:block">Membership &amp; Source</span>
            <span className="sr-only">Actions</span>
          </div>
          {filteredDeals.map((deal) => (
            <div
              key={deal.id}
              className={`grid grid-cols-[1.3fr_1fr_auto] items-center gap-4 border-t border-slate-100 px-5 py-4 text-sm sm:grid-cols-[1.4fr_0.9fr_0.9fr_1.2fr_auto] ${
                deal.membershipUnlocked ? "bg-emerald-50/40" : ""
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-800">{deal.item}</span>
                  {deal.matchesShoppingList && (
                    <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800">
                      On your list
                    </span>
                  )}
                </div>
                {deal.memberBenefit && (
                  <p className="mt-0.5 text-xs text-slate-500">{deal.memberBenefit}</p>
                )}
              </div>
              <div>
                <span className="text-slate-700">{deal.store}</span>
                {deal.zipCode && (
                  <p className="text-[11px] text-slate-400">ZIP {deal.zipCode}</p>
                )}
              </div>
              <div>
                <span className="font-bold text-emerald-800">
                  ${deal.price.toFixed(2)}{" "}
                  <span className="font-normal text-slate-500">/{deal.unit}</span>
                </span>
                {deal.regularPrice && (
                  <p className="text-xs text-slate-400 line-through">
                    ${deal.regularPrice.toFixed(2)} /{deal.unit}
                  </p>
                )}
              </div>
              <div className="hidden flex-wrap items-center gap-1.5 sm:flex">
                <span className="rounded-full bg-lime-50 px-2.5 py-0.5 text-xs font-semibold text-lime-800">
                  {deal.savings}
                </span>
                {deal.membershipUnlocked ? (
                  <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Unlocked · {deal.matchedMembershipStore}
                  </span>
                ) : deal.requiresMembership ? (
                  <Link
                    href={`/membership?store=${encodeURIComponent(deal.store)}`}
                    className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                  >
                    + Add {deal.store}
                  </Link>
                ) : null}
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {deal.source === "kroger_api" ? "Kroger Live" : "Household"}
                </span>
              </div>
              <div className="flex justify-end">
                {deal.isEditable && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteDeal(deal.id)}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                    aria-label={`Remove ${deal.item} deal`}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
