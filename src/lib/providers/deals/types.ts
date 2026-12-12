export interface ProviderDealCandidate {
  externalId: string;
  storeSlug: string;
  source: "kroger_api";
  itemName: string;
  price: number;
  regularPrice?: number;
  unit: string;
  savingsLabel: string;
  requiresMembership: boolean;
  memberBenefit: string;
  zipCode: string;
}

export interface DealProviderSyncResult {
  provider: string;
  locationLabel?: string;
  deals: ProviderDealCandidate[];
}

export interface LiveDealProvider {
  readonly id: string;
  readonly label: string;
  isConfigured(): boolean;
  fetchLiveDeals(options: { zipCode: string; terms: string[] }): Promise<DealProviderSyncResult>;
}
