import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KARNATAKA_DISTRICT_BELT,
  SAMPLE_MARKETPLACE_LISTINGS,
  WASTE_CATEGORIES,
} from '../data/categories';
import {
  BuyerRequirement,
  CombinedWasteGroup,
  ListingAlertRule,
  QuoteThread,
  UserAccount,
  WasteListing,
} from '../types/marketplace';
import {
  canListingJoinGroup,
  computeAdminRevenueBreakdown,
  computeGroupCombinedQuantity,
  computeImpactMetrics,
  convertToTonnes,
  filterAndSortListings,
  isAdminUser,
  matchNearbyBuyers,
  matchesAlertRule,
  validateAuthInput,
  validateBuyerRequirementInput,
  validateListingInput,
  validateQuoteInquiryInput,
} from './marketplaceLogic';

test('all core agricultural residue categories are present without restrictions', () => {
  const ids = WASTE_CATEGORIES.map((c) => c.id);
  const required = [
    'paddy-straw',
    'rice-straw-stubble',
    'wheat-straw',
    'corn-stover',
    'sugarcane-bagasse',
    'coconut-shell',
    'cotton-stalks',
    'other-crop-residues',
  ];
  for (const req of required) {
    assert.ok(ids.includes(req as WasteListing['categoryId']), `Missing ${req}`);
  }
  assert.ok(WASTE_CATEGORIES.length >= 16);
});

test('convertToTonnes and validateListingInput support kg or tonnes starting from 0.5 tonnes', () => {
  assert.equal(convertToTonnes(500, 'kg'), 0.5);
  assert.equal(convertToTonnes(2500, 'kg'), 2.5);
  assert.equal(convertToTonnes(3, 'tonnes'), 3);

  const tooSmallKg = validateListingInput({
    categoryId: 'paddy-straw',
    customResidueName: '',
    title: 'Small Paddy Straw Bundle',
    farmerName: 'Maheshappa',
    district: 'Mandya',
    talukOrVillage: 'Pandavapura',
    quantityValue: '400',
    quantityUnit: 'kg',
    moistureNote: 'Dry bundles',
    availabilityWindow: 'immediate',
    availableFromDate: '2026-12-15',
    pricingLabel: 'Contact for pricing',
    transportArrangement: 'buyer_arranges',
    estimatedTransportCostNote: '',
    pickupLocation: 'Pandavapura Road',
    description: 'Clean harvested straw ready for local buyer pickup.',
  });
  assert.ok(tooSmallKg.quantityValue);

  const validHalfTonneKg = validateListingInput({
    categoryId: 'paddy-straw',
    customResidueName: '',
    title: 'Half Tonne Paddy Straw',
    farmerName: 'Maheshappa',
    district: 'Mandya',
    talukOrVillage: 'Pandavapura',
    quantityValue: '500',
    quantityUnit: 'kg',
    moistureNote: 'Dry bundles',
    availabilityWindow: 'immediate',
    availableFromDate: '2026-12-15',
    pricingLabel: 'Contact for pricing',
    transportArrangement: 'buyer_arranges',
    estimatedTransportCostNote: '',
    pickupLocation: 'Pandavapura Road',
    description: 'Clean harvested straw ready for local buyer pickup.',
  });
  assert.deepEqual(validHalfTonneKg, {});

  const missingCustom = validateListingInput({
    categoryId: 'other-crop-residues',
    customResidueName: '',
    title: 'Banana Pseudostem Lot',
    farmerName: 'Kiran',
    district: 'Mandya',
    talukOrVillage: 'Maddur',
    quantityValue: '2',
    quantityUnit: 'tonnes',
    moistureNote: 'Freshly harvested',
    availabilityWindow: 'immediate',
    availableFromDate: '2026-12-15',
    pricingLabel: 'Negotiable',
    transportArrangement: 'shared_negotiable',
    estimatedTransportCostNote: '',
    pickupLocation: 'Maddur Farm Gate',
    description: 'Clean banana stems ready for fiber extraction unit.',
  });
  assert.ok(missingCustom.customResidueName);
});

test('filterAndSortListings filters accurately by Small (<5t), Medium (5-20t), Bulk (>20t), and Grouped bands', () => {
  const smallOnly = filterAndSortListings(SAMPLE_MARKETPLACE_LISTINGS, {
    search: '',
    categoryId: 'all',
    district: 'all',
    minQuantityTons: 0,
    quantityBand: 'small',
    availability: 'all',
    sortBy: 'newest',
  });
  assert.ok(smallOnly.length > 0);
  assert.ok(smallOnly.every((item) => item.quantityTons < 5));

  const mediumOnly = filterAndSortListings(SAMPLE_MARKETPLACE_LISTINGS, {
    search: '',
    categoryId: 'all',
    district: 'all',
    minQuantityTons: 0,
    quantityBand: 'medium',
    availability: 'all',
    sortBy: 'newest',
  });
  assert.ok(mediumOnly.length > 0);
  assert.ok(mediumOnly.every((item) => item.quantityTons >= 5 && item.quantityTons <= 20));

  const bulkOnly = filterAndSortListings(SAMPLE_MARKETPLACE_LISTINGS, {
    search: '',
    categoryId: 'all',
    district: 'all',
    minQuantityTons: 0,
    quantityBand: 'bulk',
    availability: 'all',
    sortBy: 'newest',
  });
  assert.ok(bulkOnly.length > 0);
  assert.ok(bulkOnly.every((item) => item.quantityTons > 20));
});

test('Combine & Sell requires farmer consent, matches same category/district, and sums individual ownership', () => {
  const group: CombinedWasteGroup = {
    id: 'group-paddy-mandya',
    title: 'Mandya Smallholder Paddy Straw Pool',
    categoryId: 'paddy-straw',
    district: 'Mandya',
    collectionHub: 'Pandavapura Road',
    transportArrangement: 'buyer_arranges',
    members: [
      {
        listingId: 'l-a',
        farmerName: 'Farmer A',
        talukOrVillage: 'Pandavapura',
        quantityTons: 2,
        consentedAt: '2026-12-13T08:00:00.000Z',
      },
      {
        listingId: 'l-b',
        farmerName: 'Farmer B',
        talukOrVillage: 'Maddur',
        quantityTons: 3,
        consentedAt: '2026-12-13T08:15:00.000Z',
      },
    ],
    status: 'active',
    createdAt: '2026-12-13T08:00:00.000Z',
    updatedAt: '2026-12-13T08:15:00.000Z',
  };

  const unconsentedListing: WasteListing = {
    ...SAMPLE_MARKETPLACE_LISTINGS[0],
    id: 'l-c-no-consent',
    categoryId: 'paddy-straw',
    district: 'Mandya',
    quantityTons: 4,
    allowCombineAndSell: false,
  };
  assert.equal(canListingJoinGroup(unconsentedListing, group).allowed, false);

  const consentedListing: WasteListing = {
    ...unconsentedListing,
    id: 'l-c',
    allowCombineAndSell: true,
  };
  assert.equal(canListingJoinGroup(consentedListing, group).allowed, true);

  const updatedGroup: CombinedWasteGroup = {
    ...group,
    members: [
      ...group.members,
      {
        listingId: consentedListing.id,
        farmerName: 'Farmer C',
        talukOrVillage: 'Srirangapatna',
        quantityTons: 4,
        consentedAt: '2026-12-13T08:30:00.000Z',
      },
    ],
  };

  assert.equal(computeGroupCombinedQuantity(updatedGroup), 9);
  assert.equal(updatedGroup.members.length, 3);
});

test('matchNearbyBuyers matches real buyer requirements by category, district, quantity fit, and combine eligibility', () => {
  const buyerReq: BuyerRequirement = {
    id: 'req-1',
    buyerName: 'Suresh Nair',
    organization: 'Cauvery Bio-Pellets',
    categoryId: 'paddy-straw',
    district: 'Mandya',
    talukOrCity: 'Maddur',
    minQuantityTons: 8,
    transportArrangement: 'buyer_arranges',
    estimatedTransportCostNote: 'Buyer lorry pickup within 35 km',
    acceptsGroupedFarmers: true,
    notes: 'Seeking dry paddy straw bales.',
    createdAt: '2026-12-13T09:00:00.000Z',
  };

  const smallSingleMatch = matchNearbyBuyers(
    { categoryId: 'paddy-straw', district: 'Mandya', quantityTons: 2 },
    [buyerReq],
    KARNATAKA_DISTRICT_BELT
  );
  assert.equal(smallSingleMatch.length, 1);
  assert.equal(smallSingleMatch[0].proximity, 'same_district');
  assert.equal(smallSingleMatch[0].quantityFit, 'needs_combine');

  const combinedGroupMatch = matchNearbyBuyers(
    { categoryId: 'paddy-straw', district: 'Mandya', quantityTons: 9, isCombinedGroup: true },
    [buyerReq],
    KARNATAKA_DISTRICT_BELT
  );
  assert.equal(combinedGroupMatch.length, 1);
  assert.equal(combinedGroupMatch[0].quantityFit, 'group_ready');
  assert.ok(combinedGroupMatch[0].matchScore > smallSingleMatch[0].matchScore);
});

test('validateBuyerRequirementInput, validateQuoteInquiryInput, matchesAlertRule, and metrics work accurately', () => {
  const reqErrors = validateBuyerRequirementInput({
    buyerName: 'A',
    organization: '',
    categoryId: 'paddy-straw',
    district: 'Mandya',
    talukOrCity: 'Maddur',
    minQuantityTons: '0.2',
    transportArrangement: 'buyer_arranges',
    estimatedTransportCostNote: '',
    notes: 'short',
  });
  assert.ok(reqErrors.buyerName);
  assert.ok(reqErrors.organization);
  assert.ok(reqErrors.minQuantityTons);

  const quoteErrors = validateQuoteInquiryInput(
    {
      buyerName: 'Vikram Rao',
      organization: 'Kaveri Bio-Energy',
      requestedQuantityTons: '20',
      preferredInspectionDate: '2026-12-18',
      message: 'Requesting quote and pickup details.',
    },
    10
  );
  assert.ok(quoteErrors.requestedQuantityTons);

  const rule: ListingAlertRule = {
    id: 'alert-1',
    categoryId: 'coconut-shell',
    district: 'Tumakuru',
    minQuantityTons: 10,
    createdAt: '2026-12-12T00:00:00.000Z',
  };
  const coconutShellSample = SAMPLE_MARKETPLACE_LISTINGS.find(
    (l) => l.categoryId === 'coconut-shell'
  )!;
  assert.equal(matchesAlertRule(coconutShellSample, rule), true);

  const users: UserAccount[] = [
    {
      id: 'u1',
      fullName: 'Ramesh',
      email: 'ramesh@example.com',
      role: 'farmer',
      district: 'Mandya',
      createdAt: '2026-12-12T00:00:00.000Z',
    },
  ];
  const threads: QuoteThread[] = [];
  const metrics = computeImpactMetrics(users, SAMPLE_MARKETPLACE_LISTINGS, threads);
  assert.equal(metrics.registeredFarmers, 1);
  assert.equal(validateAuthInput({
    mode: 'login',
    fullName: '',
    phone: '12345',
    otp: '123',
    otpSent: true,
    expectedOtp: '654321',
    district: '',
    organization: '',
  }).phone !== undefined, true);
  assert.equal(validateAuthInput({
    mode: 'login',
    fullName: '',
    phone: '9876543210',
    otp: '654321',
    otpSent: true,
    expectedOtp: '654321',
    district: '',
    organization: '',
  }).otp, undefined);

  assert.equal(
    isAdminUser({
      id: 'admin',
      fullName: 'Admin',
      phone: '9481966406',
      role: 'buyer',
      district: 'Bengaluru Rural',
      createdAt: '2026-12-14T00:00:00.000Z',
    }),
    true
  );
  assert.equal(
    isAdminUser({
      id: 'u1',
      fullName: 'Farmer',
      phone: '9876543210',
      role: 'farmer',
      district: 'Mandya',
      createdAt: '2026-12-14T00:00:00.000Z',
    }),
    false
  );

  const rev = computeAdminRevenueBreakdown(100000);
  assert.equal(rev.saleRevenue, 100000);
  assert.equal(rev.grossProfitCommission, 8000);
  assert.equal(rev.gstOnCommission, 1440);
  assert.equal(rev.netProfit, 6560);
});
