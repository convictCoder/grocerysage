import type { DealProviderSyncResult, LiveDealProvider, ProviderDealCandidate } from "./types";

const KROGER_BASE_URL = "https://api.kroger.com/v1";

interface KrogerTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface KrogerLocationsResponse {
  data?: Array<{
    locationId?: string;
    name?: string;
    chain?: string;
    address?: {
      city?: string;
      state?: string;
    };
  }>;
}

interface KrogerProductsResponse {
  data?: Array<{
    productId?: string;
    description?: string;
    items?: Array<{
      size?: string;
      price?: {
        regular?: number;
        promo?: number;
      };
    }>;
  }>;
}

function getKrogerCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.KROGER_CLIENT_ID?.trim();
  const clientSecret = process.env.KROGER_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return null;
  }
  return { clientId, clientSecret };
}

async function fetchAccessToken(clientId: string, clientSecret: string): Promise<string> {
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(`${KROGER_BASE_URL}/connect/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: "product.compact",
    }),
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as KrogerTokenResponse | null;
  if (!response.ok || !payload?.access_token) {
    throw new Error(
      payload?.error_description ??
        payload?.error ??
        `Kroger authentication failed (${response.status}).`,
    );
  }

  return payload.access_token;
}

async function findNearestLocation(
  token: string,
  zipCode: string,
): Promise<{ locationId: string; label: string }> {
  const url = new URL(`${KROGER_BASE_URL}/locations`);
  url.searchParams.set("filter.zipCode.near", zipCode);
  url.searchParams.set("filter.limit", "1");

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Could not look up Kroger locations for ZIP ${zipCode} (${response.status}).`);
  }

  const payload = (await response.json()) as KrogerLocationsResponse;
  const location = payload.data?.[0];
  if (!location?.locationId) {
    throw new Error(`No Kroger-family store found near ZIP code ${zipCode}.`);
  }

  const cityState = [location.address?.city, location.address?.state].filter(Boolean).join(", ");
  const label = [location.name ?? location.chain ?? "Kroger", cityState].filter(Boolean).join(" · ");

  return { locationId: location.locationId, label };
}

async function fetchProductsForTerm(
  token: string,
  locationId: string,
  term: string,
  zipCode: string,
): Promise<ProviderDealCandidate[]> {
  const url = new URL(`${KROGER_BASE_URL}/products`);
  url.searchParams.set("filter.term", term);
  url.searchParams.set("filter.locationId", locationId);
  url.searchParams.set("filter.limit", "4");

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) {
    return [];
  }

  const payload = (await response.json()) as KrogerProductsResponse;
  const results: ProviderDealCandidate[] = [];

  for (const product of payload.data ?? []) {
    const firstItem = product.items?.[0];
    const regular = firstItem?.price?.regular;
    const promo = firstItem?.price?.promo;

    if (!product.productId || !product.description || !regular || regular <= 0) {
      continue;
    }

    const hasPromo = typeof promo === "number" && promo > 0 && promo < regular;
    const effectivePrice = hasPromo ? promo : regular;
    const pctSaved = hasPromo ? Math.round(((regular - promo) / regular) * 100) : 0;

    results.push({
      externalId: `kroger:${locationId}:${product.productId}`,
      storeSlug: "kroger",
      source: "kroger_api",
      itemName: product.description.slice(0, 160),
      price: Number(effectivePrice.toFixed(2)),
      regularPrice: hasPromo ? Number(regular.toFixed(2)) : undefined,
      unit: (firstItem?.size || "each").slice(0, 40),
      savingsLabel: hasPromo && pctSaved > 0 ? `Save ${pctSaved}%` : "Live store price",
      requiresMembership: hasPromo,
      memberBenefit: hasPromo ? "Kroger Plus live promo price" : "",
      zipCode,
    });
  }

  return results;
}

export const krogerDealProvider: LiveDealProvider = {
  id: "kroger",
  label: "Kroger Live Products API",

  isConfigured(): boolean {
    return getKrogerCredentials() !== null;
  },

  async fetchLiveDeals({ zipCode, terms }): Promise<DealProviderSyncResult> {
    const credentials = getKrogerCredentials();
    if (!credentials) {
      throw new Error(
        "Kroger API is not configured. Add KROGER_CLIENT_ID and KROGER_CLIENT_SECRET to .env.local (free at developer.kroger.com).",
      );
    }

    const token = await fetchAccessToken(credentials.clientId, credentials.clientSecret);
    const { locationId, label } = await findNearestLocation(token, zipCode);

    const uniqueTerms = Array.from(
      new Set(terms.map((term) => term.trim()).filter(Boolean)),
    ).slice(0, 8);

    const batches = await Promise.all(
      uniqueTerms.map((term) => fetchProductsForTerm(token, locationId, term, zipCode)),
    );

    const deduped = new Map<string, ProviderDealCandidate>();
    for (const candidate of batches.flat()) {
      if (!deduped.has(candidate.externalId)) {
        deduped.set(candidate.externalId, candidate);
      }
    }

    return {
      provider: this.label,
      locationLabel: label,
      deals: Array.from(deduped.values()),
    };
  },
};
