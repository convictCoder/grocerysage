import { NextResponse } from "next/server";
import { requireAuthenticatedContext } from "@/lib/auth/context";
import { krogerDealProvider } from "@/lib/providers/deals/kroger";
import { upsertSyncedDeals } from "@/lib/repositories/deals";
import { listUncheckedShoppingItems } from "@/lib/repositories/shopping-list";
import type { SyncDealsResponse } from "@/types";

const DEFAULT_SYNC_TERMS = ["milk", "eggs", "chicken breast", "spinach", "bananas", "bread"];

export async function POST(request: Request) {
  const auth = await requireAuthenticatedContext();
  if (!auth.ok) return auth.response;

  if (!krogerDealProvider.isConfigured()) {
    return NextResponse.json(
      {
        error:
          "Kroger Live API credentials are not configured yet. Add KROGER_CLIENT_ID and KROGER_CLIENT_SECRET to .env.local (free at developer.kroger.com).",
      },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const rawZip = typeof body?.zipCode === "string" ? body.zipCode.trim() : "";

  if (!/^\d{5}$/.test(rawZip)) {
    return NextResponse.json(
      { error: "Enter a valid 5-digit US ZIP code to sync local Kroger prices." },
      { status: 400 },
    );
  }

  try {
    const uncheckedItems = await listUncheckedShoppingItems(
      auth.context.supabase,
      auth.context.household.id,
    );

    const requestedTerms = Array.isArray(body?.terms)
      ? body.terms.filter((term): term is string => typeof term === "string" && Boolean(term.trim()))
      : [];

    const termsToSearch =
      requestedTerms.length > 0
        ? requestedTerms.slice(0, 8)
        : uncheckedItems.length > 0
          ? uncheckedItems.map((item) => item.name).slice(0, 8)
          : DEFAULT_SYNC_TERMS;

    const result = await krogerDealProvider.fetchLiveDeals({
      zipCode: rawZip,
      terms: termsToSearch,
    });

    const syncedCount = await upsertSyncedDeals(
      auth.context.supabase,
      auth.context.household.id,
      auth.context.user.id,
      result.deals,
    );

    const payload: SyncDealsResponse = {
      provider: result.provider,
      locationLabel: result.locationLabel,
      syncedCount,
      termsSearched: termsToSearch,
    };

    return NextResponse.json(payload);
  } catch (reason) {
    const message = reason instanceof Error ? reason.message : "Could not sync live Kroger prices.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
