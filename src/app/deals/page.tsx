"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import type { DealsResponse } from "@/types";

type DealFilter = "all" | "unlocked" | "locked";

export default function DealsPage() {
  const [data, setData] = useState<DealsResponse | null>(null);
  const [filter, setFilter] = useState<DealFilter>("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .deals()
      .then(setData)
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : "Could not load deals.");
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredDeals = useMemo(() => {
    const deals = data?.deals ?? [];
    if (filter === "unlocked") return deals.filter((deal) => deal.membershipUnlocked);
    if (filter === "locked") return deals.filter((deal) => deal.requiresMembership && !deal.membershipUnlocked);
    return deals;
  }, [data, filter]);

  return (
    <div>
      <PageHeading
        title="Deals for your list"
        description="Sample grocery prices matched against your unchecked shopping list items and active household club memberships."
      />

      {error && (
        <div className="mb-5">
          <Notice>{error}</Notice>
        </div>
      )}

      {!loading && data && (
        <section className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-emerald-950">
                {data.activeMemberships.length === 0
                  ? "No active club memberships saved yet"
                  : `${data.activeMemberships.length} active ${data.activeMemberships.length === 1 ? "membership" : "memberships"} unlocking ${data.unlockedCount} club ${data.unlockedCount === 1 ? "deal" : "deals"}`}
              </p>
              <p className="mt-1 text-sm text-emerald-900/80">
                {data.activeMemberships.length === 0
                  ? "Add Costco, Sam's Club, Kroger, Walmart+, or Target Circle to highlight member-only discounts."
                  : "Member-only deals from your saved stores are highlighted below."}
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
              className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              Manage memberships
            </Link>
          </div>
        </section>
      )}

      {!loading && data && (
        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === "all"
                ? "bg-emerald-800 text-white"
                : "border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50"
            }`}
          >
            All deals ({data.deals.length})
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
      )}

      {loading ? (
        <p className="text-slate-500">Finding deals...</p>
      ) : filteredDeals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-slate-500">
          {filter === "unlocked"
            ? "None of these deals are unlocked yet. Add a matching club membership to see your member discounts."
            : "No matching deals found for this filter."}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="grid grid-cols-[1.2fr_1fr_auto] gap-4 bg-emerald-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-emerald-900 sm:grid-cols-[1.2fr_1fr_1fr_1.1fr]">
            <span>Item</span>
            <span>Store</span>
            <span>Price</span>
            <span className="hidden sm:block">Membership &amp; Savings</span>
          </div>
          {filteredDeals.map((deal) => (
            <div
              key={`${deal.item}-${deal.store}`}
              className={`grid grid-cols-[1.2fr_1fr_auto] items-center gap-4 border-t border-slate-100 px-5 py-4 text-sm sm:grid-cols-[1.2fr_1fr_1fr_1.1fr] ${
                deal.membershipUnlocked ? "bg-emerald-50/40" : ""
              }`}
            >
              <div>
                <span className="font-semibold text-slate-800">{deal.item}</span>
                {deal.memberBenefit && (
                  <p className="mt-0.5 text-xs text-slate-500">{deal.memberBenefit}</p>
                )}
              </div>
              <span className="text-slate-600">{deal.store}</span>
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
              <div className="hidden flex-wrap items-center gap-2 sm:flex">
                <span className="rounded-full bg-lime-50 px-3 py-1 text-xs font-semibold text-lime-800">
                  {deal.savings}
                </span>
                {deal.membershipUnlocked ? (
                  <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">
                    Unlocked · {deal.matchedMembershipStore}
                  </span>
                ) : deal.requiresMembership ? (
                  <Link
                    href={`/membership?store=${encodeURIComponent(deal.store)}`}
                    className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                  >
                    + Add {deal.store}
                  </Link>
                ) : (
                  <span className="text-xs text-slate-400">Open to all</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Prices are illustrative mock data, not live retailer offers.
      </p>
    </div>
  );
}
