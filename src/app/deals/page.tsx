"use client";

import { useEffect, useState } from "react";
import { Notice } from "@/components/notice";
import { PageHeading } from "@/components/page-heading";
import { api } from "@/lib/api";
import type { Deal } from "@/types";

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.deals().then(setDeals).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : "Could not load deals.");
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeading title="Deals for your list" description="A quick look at sample prices for common grocery items. Connect a live deals provider in the API when you’re ready." />
      {error && <div className="mb-5"><Notice>{error}</Notice></div>}
      {loading ? <p className="text-slate-500">Finding deals...</p> : (
        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
          <div className="grid grid-cols-[1fr_1fr_auto] gap-4 bg-emerald-50 px-5 py-3 text-xs font-bold uppercase tracking-wide text-emerald-900 sm:grid-cols-4">
            <span>Item</span><span>Store</span><span>Price</span><span className="hidden sm:block">Savings</span>
          </div>
          {deals.map((deal) => (
            <div key={`${deal.item}-${deal.store}`} className="grid grid-cols-[1fr_1fr_auto] items-center gap-4 border-t border-slate-100 px-5 py-4 text-sm sm:grid-cols-4">
              <span className="font-semibold text-slate-800">{deal.item}</span>
              <span className="text-slate-600">{deal.store}</span>
              <span className="font-bold text-emerald-800">${deal.price.toFixed(2)} <span className="font-normal text-slate-500">/{deal.unit}</span></span>
              <span className="hidden rounded-full bg-lime-50 px-3 py-1 text-xs font-semibold text-lime-800 sm:inline-flex">{deal.savings}</span>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-xs text-slate-500">Prices are illustrative mock data, not live retailer offers.</p>
    </div>
  );
}
