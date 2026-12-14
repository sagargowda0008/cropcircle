import { WASTE_CATEGORIES } from '../data/categories';
import {
  BuyerRequirement,
  CombinedWasteGroup,
  QuoteThread,
  ReuseApplicationType,
  UserAccount,
  WasteCategoryId,
  WasteListing,
} from '../types/marketplace';
import { computeGroupCombinedQuantity } from './marketplaceLogic';

/**
 * Residue-specific appropriate reuse applications.
 * Only applications scientifically & practically appropriate for each residue type are listed.
 */
export const RESIDUE_REUSE_APPLICATIONS: Record<
  WasteCategoryId,
  ReuseApplicationType[]
> = {
  'paddy-straw': [
    'Biomass energy',
    'Compost and organic inputs',
    'Animal bedding or suitable feed',
    'Bio-based manufacturing',
  ],
  'rice-straw-stubble': [
    'Biomass energy',
    'Compost and organic inputs',
    'Bio-based manufacturing',
  ],
  'rice-husk': [
    'Biomass energy',
    'Industrial raw materials',
    'Animal bedding or suitable feed',
  ],
  'wheat-straw': [
    'Animal bedding or suitable feed',
    'Compost and organic inputs',
    'Bio-based manufacturing',
    'Biomass energy',
  ],
  'corn-stover': [
    'Animal bedding or suitable feed',
    'Biomass energy',
    'Compost and organic inputs',
  ],
  'sugarcane-bagasse': [
    'Bio-based manufacturing',
    'Biomass energy',
    'Industrial raw materials',
  ],
  'sugarcane-trash': [
    'Biomass energy',
    'Compost and organic inputs',
  ],
  'coconut-shell': [
    'Biomass energy',
    'Industrial raw materials',
  ],
  'cotton-stalks': [
    'Biomass energy',
    'Bio-based manufacturing',
    'Industrial raw materials',
  ],
  'coconut-husk': [
    'Bio-based manufacturing',
    'Compost and organic inputs',
    'Biomass energy',
    'Industrial raw materials',
  ],
  'arecanut-husk': [
    'Bio-based manufacturing',
    'Compost and organic inputs',
    'Biomass energy',
  ],
  'groundnut-shells': [
    'Biomass energy',
    'Industrial raw materials',
    'Animal bedding or suitable feed',
  ],
  'soybean-pulse-husk': [
    'Animal bedding or suitable feed',
    'Biomass energy',
    'Compost and organic inputs',
  ],
  'sunflower-sesame-stalks': [
    'Biomass energy',
    'Compost and organic inputs',
  ],
  'millet-sorghum-stover': [
    'Animal bedding or suitable feed',
    'Biomass energy',
    'Compost and organic inputs',
  ],
  'other-crop-residues': [
    'Biomass energy',
    'Compost and organic inputs',
    'Industrial raw materials',
  ],
};

export interface CategoryTradedStat {
  categoryId: WasteCategoryId;
  categoryName: string;
  listedTons: number;
  soldTons: number;
  deliveredTons: number;
  verifiedTransactions: number;
}

export interface MonthlyImpactPoint {
  monthKey: string; // YYYY-MM
  label: string; // e.g., Dec 2026
  listedTons: number;
  soldTons: number;
  deliveredTons: number;
  verifiedTransactions: number;
}

export interface DistrictImpactStat {
  district: string;
  listedTons: number;
  soldTons: number;
  deliveredTons: number;
  participatingFarmers: number;
  participatingBuyers: number;
}

export interface EnvironmentalImpactSummary {
  // Strictly separated core volume metrics (NEVER mixed)
  totalListedTons: number;
  totalSoldTons: number; // "Agricultural Waste Recovered" (verified completed transactions)
  totalDeliveredTons: number; // "Waste Reused" (confirmed deliveries ONLY)

  // Verified participant & connection metrics
  farmersEmpowered: number; // unique farmers with >= 1 verified completed transaction
  buyerConnections: number; // count of verified completed farmer-buyer transactions
  verifiedCompletedTransactions: number;
  confirmedDeliveryCount: number;
  participatingFarmers: number; // unique real farmers across listings & verified transactions
  participatingBuyers: number; // unique real buyers across requirements & verified transactions
  verifiedParticipatingBuyers: number; // unique buyers with >= 1 verified completed transaction

  // Small farmer impact (explicit consent only)
  smallFarmerListingsCount: number;
  consentedCombinedGroupsCount: number;
  consentedCombinedFarmersCount: number;
  consentedCombinedTons: number;

  // Breakdowns for charts
  categoriesTraded: CategoryTradedStat[];
  monthlyTrends: MonthlyImpactPoint[];
  districtParticipation: DistrictImpactStat[];

  // Data integrity & audit metadata
  hasVerifiedImpactData: boolean;
  hasAnyRealActivity: boolean;
  excludedCancelledCount: number;
  excludedUnverifiedDeliveryCount: number;
  lastUpdatedAt: string | null;
}

function roundTwo(val: number): number {
  return Math.round(val * 100) / 100;
}

function toMonthKey(iso?: string): string {
  if (!iso) return 'Unknown';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown';
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-');
  const names = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const idx = Number(month) - 1;
  if (!year || idx < 0 || idx > 11) return monthKey;
  return `${names[idx]} ${year}`;
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/**
 * Pure aggregation engine reading strictly from real database records.
 * Excludes:
 *  - Non-real sample catalog records (isRealUserRecord === false)
 *  - Cancelled transactions (status === 'cancelled')
 *  - Duplicate records (by id)
 *  - Unverified deliveries (deliveryConfirmed !== true || status !== 'delivered_verified')
 */
export function computeEnvironmentalImpact(input: {
  users: UserAccount[];
  userListings: WasteListing[];
  combinedGroups: CombinedWasteGroup[];
  buyerRequirements: BuyerRequirement[];
  threads: QuoteThread[];
}): EnvironmentalImpactSummary {
  const realListings = dedupeById(input.userListings).filter(
    (l) => l.isRealUserRecord
  );
  const uniqueThreads = dedupeById(input.threads);
  const uniqueGroups = dedupeById(input.combinedGroups);
  const uniqueReqs = dedupeById(input.buyerRequirements);
  const uniqueUsers = dedupeById(input.users);

  let excludedCancelledCount = 0;
  let excludedUnverifiedDeliveryCount = 0;

  const verifiedCompletedThreads: QuoteThread[] = [];
  const confirmedDeliveredThreads: QuoteThread[] = [];

  for (const thread of uniqueThreads) {
    if (thread.status === 'cancelled') {
      excludedCancelledCount += 1;
      continue;
    }

    const isCompletedStatus =
      thread.status === 'completed' || thread.status === 'delivered_verified';
    // Backward-compatible: older completed threads without explicit boolean count as verified completed
    const isVerifiedTx =
      isCompletedStatus && thread.verifiedTransaction !== false;

    if (isVerifiedTx) {
      verifiedCompletedThreads.push(thread);
    }

    if (
      thread.status === 'delivered_verified' &&
      thread.deliveryConfirmed === true
    ) {
      confirmedDeliveredThreads.push(thread);
    } else if (thread.status === 'completed' && thread.deliveryConfirmed !== true) {
      excludedUnverifiedDeliveryCount += 1;
    }
  }

  // 1. Listed quantity (real user listings only)
  const totalListedTons = roundTwo(
    realListings.reduce((sum, l) => sum + Math.max(0, l.quantityTons), 0)
  );

  // 2. Sold quantity ("Agricultural Waste Recovered" — verified completed transactions)
  const totalSoldTons = roundTwo(
    verifiedCompletedThreads.reduce(
      (sum, t) => sum + Math.max(0, t.requestedQuantityTons),
      0
    )
  );

  // 3. Delivered quantity ("Waste Reused" — strictly confirmed deliveries)
  const totalDeliveredTons = roundTwo(
    confirmedDeliveredThreads.reduce(
      (sum, t) =>
        sum + Math.max(0, t.deliveredQuantityTons ?? t.requestedQuantityTons),
      0
    )
  );

  // Unique farmers empowered (>= 1 verified completed transaction)
  const empoweredFarmerKeys = new Set<string>();
  const verifiedBuyerKeys = new Set<string>();
  for (const t of verifiedCompletedThreads) {
    empoweredFarmerKeys.add(
      (t.farmerId || t.farmerName).trim().toLowerCase()
    );
    verifiedBuyerKeys.add(
      (t.buyerId || `${t.buyerName}::${t.organization}`).trim().toLowerCase()
    );
  }

  // Participating farmers & buyers (real accounts, listings, requirements, or verified trades)
  const allFarmerKeys = new Set<string>(empoweredFarmerKeys);
  for (const l of realListings) {
    allFarmerKeys.add((l.farmerId || l.farmerName).trim().toLowerCase());
  }
  for (const u of uniqueUsers) {
    if (u.role === 'farmer') {
      allFarmerKeys.add(u.id.trim().toLowerCase());
    }
  }

  const allBuyerKeys = new Set<string>(verifiedBuyerKeys);
  for (const req of uniqueReqs) {
    allBuyerKeys.add(
      (req.buyerId || `${req.buyerName}::${req.organization}`)
        .trim()
        .toLowerCase()
    );
  }
  for (const t of uniqueThreads) {
    if (t.status !== 'cancelled') {
      allBuyerKeys.add(
        (t.buyerId || `${t.buyerName}::${t.organization}`).trim().toLowerCase()
      );
    }
  }
  for (const u of uniqueUsers) {
    if (u.role === 'buyer') {
      allBuyerKeys.add(u.id.trim().toLowerCase());
    }
  }

  // Small farmer & consented combined group stats
  const smallFarmerListingsCount = realListings.filter(
    (l) => l.quantityTons < 5
  ).length;
  const consentedGroups = uniqueGroups
    .filter((g) => g.status !== 'completed')
    .map((g) => ({
      ...g,
      members: g.members.filter((m) => Boolean(m.consentedAt)),
    }))
    .filter((g) => g.members.length > 0);

  const consentedCombinedTons = roundTwo(
    consentedGroups.reduce((sum, g) => sum + computeGroupCombinedQuantity(g), 0)
  );
  const consentedFarmerKeys = new Set<string>();
  for (const g of consentedGroups) {
    for (const m of g.members) {
      consentedFarmerKeys.add(
        (m.farmerId || `${m.farmerName}::${m.talukOrVillage}`)
          .trim()
          .toLowerCase()
      );
    }
  }

  // Category-wise aggregation (listed vs sold vs delivered)
  const categoryMap = new Map<WasteCategoryId, CategoryTradedStat>();
  const ensureCategory = (catId: WasteCategoryId): CategoryTradedStat => {
    const existing = categoryMap.get(catId);
    if (existing) return existing;
    const catName =
      WASTE_CATEGORIES.find((c) => c.id === catId)?.name ?? catId;
    const entry: CategoryTradedStat = {
      categoryId: catId,
      categoryName: catName,
      listedTons: 0,
      soldTons: 0,
      deliveredTons: 0,
      verifiedTransactions: 0,
    };
    categoryMap.set(catId, entry);
    return entry;
  };

  for (const l of realListings) {
    const entry = ensureCategory(l.categoryId);
    entry.listedTons = roundTwo(entry.listedTons + l.quantityTons);
  }
  for (const t of verifiedCompletedThreads) {
    const entry = ensureCategory(t.categoryId);
    entry.soldTons = roundTwo(entry.soldTons + t.requestedQuantityTons);
    entry.verifiedTransactions += 1;
  }
  for (const t of confirmedDeliveredThreads) {
    const entry = ensureCategory(t.categoryId);
    entry.deliveredTons = roundTwo(
      entry.deliveredTons +
        (t.deliveredQuantityTons ?? t.requestedQuantityTons)
    );
  }
  const categoriesTraded = Array.from(categoryMap.values()).sort(
    (a, b) =>
      b.soldTons - a.soldTons ||
      b.deliveredTons - a.deliveredTons ||
      b.listedTons - a.listedTons
  );

  // Monthly transaction trends
  const monthMap = new Map<string, MonthlyImpactPoint>();
  const ensureMonth = (monthKey: string): MonthlyImpactPoint => {
    const existing = monthMap.get(monthKey);
    if (existing) return existing;
    const point: MonthlyImpactPoint = {
      monthKey,
      label: formatMonthLabel(monthKey),
      listedTons: 0,
      soldTons: 0,
      deliveredTons: 0,
      verifiedTransactions: 0,
    };
    monthMap.set(monthKey, point);
    return point;
  };

  for (const l of realListings) {
    const mk = toMonthKey(l.createdAt);
    if (mk !== 'Unknown') {
      const p = ensureMonth(mk);
      p.listedTons = roundTwo(p.listedTons + l.quantityTons);
    }
  }
  for (const t of verifiedCompletedThreads) {
    const mk = toMonthKey(t.completedAt || t.updatedAt || t.createdAt);
    if (mk !== 'Unknown') {
      const p = ensureMonth(mk);
      p.soldTons = roundTwo(p.soldTons + t.requestedQuantityTons);
      p.verifiedTransactions += 1;
    }
  }
  for (const t of confirmedDeliveredThreads) {
    const mk = toMonthKey(t.deliveredAt || t.updatedAt || t.createdAt);
    if (mk !== 'Unknown') {
      const p = ensureMonth(mk);
      p.deliveredTons = roundTwo(
        p.deliveredTons + (t.deliveredQuantityTons ?? t.requestedQuantityTons)
      );
    }
  }
  const monthlyTrends = Array.from(monthMap.values()).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );

  // District-wise participation in Karnataka
  const districtMap = new Map<
    string,
    {
      listedTons: number;
      soldTons: number;
      deliveredTons: number;
      farmers: Set<string>;
      buyers: Set<string>;
    }
  >();
  const ensureDistrict = (district: string) => {
    const key = district.trim() || 'Karnataka';
    const existing = districtMap.get(key);
    if (existing) return existing;
    const entry = {
      listedTons: 0,
      soldTons: 0,
      deliveredTons: 0,
      farmers: new Set<string>(),
      buyers: new Set<string>(),
    };
    districtMap.set(key, entry);
    return entry;
  };

  for (const l of realListings) {
    const d = ensureDistrict(l.district);
    d.listedTons = roundTwo(d.listedTons + l.quantityTons);
    d.farmers.add((l.farmerId || l.farmerName).trim().toLowerCase());
  }
  for (const req of uniqueReqs) {
    const d = ensureDistrict(req.district);
    d.buyers.add(
      (req.buyerId || `${req.buyerName}::${req.organization}`)
        .trim()
        .toLowerCase()
    );
  }
  for (const t of verifiedCompletedThreads) {
    const d = ensureDistrict(t.district);
    d.soldTons = roundTwo(d.soldTons + t.requestedQuantityTons);
    d.farmers.add((t.farmerId || t.farmerName).trim().toLowerCase());
    d.buyers.add(
      (t.buyerId || `${t.buyerName}::${t.organization}`).trim().toLowerCase()
    );
  }
  for (const t of confirmedDeliveredThreads) {
    const d = ensureDistrict(t.district);
    d.deliveredTons = roundTwo(
      d.deliveredTons + (t.deliveredQuantityTons ?? t.requestedQuantityTons)
    );
  }

  const districtParticipation: DistrictImpactStat[] = Array.from(
    districtMap.entries()
  )
    .map(([district, val]) => ({
      district,
      listedTons: val.listedTons,
      soldTons: val.soldTons,
      deliveredTons: val.deliveredTons,
      participatingFarmers: val.farmers.size,
      participatingBuyers: val.buyers.size,
    }))
    .sort(
      (a, b) =>
        b.soldTons +
        b.listedTons -
        (a.soldTons + a.listedTons)
    );

  // Latest real timestamp across all stored real records
  const timestamps: number[] = [];
  for (const l of realListings) {
    const ms = Date.parse(l.createdAt);
    if (Number.isFinite(ms)) timestamps.push(ms);
  }
  for (const t of uniqueThreads) {
    const ms = Date.parse(t.deliveredAt || t.completedAt || t.updatedAt || t.createdAt);
    if (Number.isFinite(ms)) timestamps.push(ms);
  }
  for (const g of consentedGroups) {
    const ms = Date.parse(g.updatedAt || g.createdAt);
    if (Number.isFinite(ms)) timestamps.push(ms);
  }
  for (const r of uniqueReqs) {
    const ms = Date.parse(r.createdAt);
    if (Number.isFinite(ms)) timestamps.push(ms);
  }
  const lastUpdatedAt =
    timestamps.length > 0
      ? new Date(Math.max(...timestamps)).toISOString()
      : null;

  const hasVerifiedImpactData = verifiedCompletedThreads.length > 0;
  const hasAnyRealActivity =
    realListings.length > 0 ||
    uniqueThreads.length > 0 ||
    consentedGroups.length > 0 ||
    uniqueReqs.length > 0;

  return {
    totalListedTons,
    totalSoldTons,
    totalDeliveredTons,
    farmersEmpowered: empoweredFarmerKeys.size,
    buyerConnections: verifiedCompletedThreads.length,
    verifiedCompletedTransactions: verifiedCompletedThreads.length,
    confirmedDeliveryCount: confirmedDeliveredThreads.length,
    participatingFarmers: allFarmerKeys.size,
    participatingBuyers: allBuyerKeys.size,
    verifiedParticipatingBuyers: verifiedBuyerKeys.size,
    smallFarmerListingsCount,
    consentedCombinedGroupsCount: consentedGroups.length,
    consentedCombinedFarmersCount: consentedFarmerKeys.size,
    consentedCombinedTons,
    categoriesTraded,
    monthlyTrends,
    districtParticipation,
    hasVerifiedImpactData,
    hasAnyRealActivity,
    excludedCancelledCount,
    excludedUnverifiedDeliveryCount,
    lastUpdatedAt,
  };
}

export interface EnvironmentalEstimateInput {
  reusedResidueTons: number;
  /**
   * Percentage (0 to 100) of reused residue estimated to have otherwise been burned in open fields.
   * Never defaults to 100% because some crop residue is already used for fodder, mulching, or composting.
   */
  assumedBurnBaselinePercent: number;
  /**
   * Moisture fraction (0.05 to 0.40) to convert field-weight tonnes to dry-matter tonnes.
   */
  assumedMoisturePercent: number;
}

export interface EnvironmentalEstimateResult {
  residueReusedTons: number;
  dryMatterReusedTons: number;
  estimatedAvoidedOpenBurningTons: number;
  /**
   * Non-CO2 GHG avoided range (CH4 + N2O in tCO2e) per IPCC 2006 / 2019 Vol. 4 Ch. 2 Table 2.5
   * for agricultural residue open-field burning (EF_CH4 = 2.7 g/kg DM, EF_N2O = 0.07 g/kg DM,
   * combustion factor Cf = 0.80 ± 0.15, IPCC AR6 GWP100 CH4=27.2, N2O=273).
   * Reported strictly as a conservative low–high range rather than a single fixed claim.
   */
  estimatedAvoidedNonCo2GhgLowTco2e: number;
  estimatedAvoidedNonCo2GhgHighTco2e: number;
}

export function calculateEnvironmentalEstimate(
  input: EnvironmentalEstimateInput
): EnvironmentalEstimateResult {
  const safeTons = Math.max(0, Number.isFinite(input.reusedResidueTons) ? input.reusedResidueTons : 0);
  const burnShare = Math.min(100, Math.max(0, input.assumedBurnBaselinePercent)) / 100;
  const moistureShare = Math.min(50, Math.max(0, input.assumedMoisturePercent)) / 100;

  const dryMatterReusedTons = roundTwo(safeTons * (1 - moistureShare));
  const estimatedAvoidedOpenBurningTons = roundTwo(safeTons * burnShare);
  const avoidedBurnDryMatterTons = safeTons * burnShare * (1 - moistureShare);

  // IPCC Vol. 4 Table 2.5 non-CO2 emission factors for agricultural residue open burning:
  // CH4 = 2.7 g/kg DM (0.0027 t/t DM), N2O = 0.07 g/kg DM (0.00007 t/t DM)
  // AR6 GWP100: CH4 (non-fossil) = 27.2, N2O = 273
  // Per tonne dry matter combusted: (0.0027 * 27.2) + (0.00007 * 273) = 0.07344 + 0.01911 = 0.09255 tCO2e / t DM
  // Apply IPCC combustion factor uncertainty range (0.65 conservative low to 0.90 upper bound)
  const nonCo2PerCombustedDryTonne = 0.0027 * 27.2 + 0.00007 * 273;
  const lowFactor = nonCo2PerCombustedDryTonne * 0.65;
  const highFactor = nonCo2PerCombustedDryTonne * 0.9;

  return {
    residueReusedTons: roundTwo(safeTons),
    dryMatterReusedTons,
    estimatedAvoidedOpenBurningTons,
    estimatedAvoidedNonCo2GhgLowTco2e: roundTwo(avoidedBurnDryMatterTons * lowFactor),
    estimatedAvoidedNonCo2GhgHighTco2e: roundTwo(avoidedBurnDryMatterTons * highFactor),
  };
}
