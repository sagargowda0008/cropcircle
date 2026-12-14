export type UserRole = 'farmer' | 'buyer';

export type WasteCategoryId =
  | 'paddy-straw'
  | 'rice-straw-stubble'
  | 'rice-husk'
  | 'wheat-straw'
  | 'corn-stover'
  | 'sugarcane-bagasse'
  | 'sugarcane-trash'
  | 'coconut-shell'
  | 'cotton-stalks'
  | 'coconut-husk'
  | 'arecanut-husk'
  | 'groundnut-shells'
  | 'soybean-pulse-husk'
  | 'sunflower-sesame-stalks'
  | 'millet-sorghum-stover'
  | 'other-crop-residues';

export type CategoryGroup = 'all' | 'cereal' | 'cash-crops' | 'plantation-oilseed';

export type BotanicalVariant =
  | 'maize'
  | 'wheat'
  | 'cotton'
  | 'mustard'
  | 'pulse'
  | 'sunflower'
  | 'millet'
  | 'other';

export interface WasteCategory {
  id: WasteCategoryId;
  name: string;
  group: Exclude<CategoryGroup, 'all'>;
  shortDescription: string;
  typicalUses: string;
  keyRegions: string;
  imageUrl?: string;
  imageClassName?: string;
  botanicalVariant?: BotanicalVariant;
}

export interface UserAccount {
  id: string;
  fullName: string;
  phone?: string;
  email?: string;
  role: UserRole;
  state?: string;
  district: string;
  organization?: string;
  verified?: boolean;
  createdAt: string;
}

export type ListingStatus = 'active' | 'in_discussion' | 'completed';
export type AvailabilityWindow = 'immediate' | 'this_week' | 'scheduled';
export type QuantityInputUnit = 'tonnes' | 'kg';
export type TransportArrangement =
  | 'buyer_arranges'
  | 'farmer_arranges'
  | 'shared_negotiable';
export type QuantityBandFilter =
  | 'all'
  | 'small'
  | 'medium'
  | 'bulk'
  | 'grouped';
export type PricingLabel = 'Contact for pricing' | 'Negotiable';

export interface WasteListing {
  id: string;
  categoryId: WasteCategoryId;
  customResidueName?: string;
  title: string;
  farmerName: string;
  farmerId?: string;
  verifiedFarmer: boolean;
  district: string;
  talukOrVillage: string;
  quantityTons: number;
  moistureNote: string;
  availabilityWindow: AvailabilityWindow;
  availableFromDate: string;
  pricingLabel: PricingLabel;
  transportArrangement: TransportArrangement;
  estimatedTransportCostNote?: string;
  pickupLocation: string;
  allowCombineAndSell: boolean;
  combinedGroupId?: string;
  photos: string[];
  description: string;
  status: ListingStatus;
  createdAt: string;
  isRealUserRecord: boolean;
}

export interface CombinedGroupMember {
  listingId: string;
  farmerName: string;
  farmerId?: string;
  talukOrVillage: string;
  quantityTons: number;
  consentedAt: string;
}

export interface CombinedWasteGroup {
  id: string;
  title: string;
  categoryId: WasteCategoryId;
  customResidueName?: string;
  district: string;
  collectionHub: string;
  transportArrangement: TransportArrangement;
  estimatedTransportCostNote?: string;
  members: CombinedGroupMember[];
  status: ListingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerRequirement {
  id: string;
  buyerName: string;
  organization: string;
  buyerId?: string;
  categoryId: WasteCategoryId;
  district: string;
  talukOrCity: string;
  minQuantityTons: number;
  maxQuantityTons?: number;
  transportArrangement: TransportArrangement;
  estimatedTransportCostNote?: string;
  acceptsGroupedFarmers: boolean;
  notes: string;
  createdAt: string;
}

export interface BuyerMatchResult {
  requirement: BuyerRequirement;
  proximity: 'same_district' | 'same_belt' | 'statewide';
  quantityFit: 'direct' | 'needs_combine' | 'group_ready';
  transportSummary: string;
  matchScore: number;
}

export type ThreadStatus =
  | 'open'
  | 'inspection_scheduled'
  | 'completed'
  | 'delivered_verified'
  | 'cancelled';

export type ReuseApplicationType =
  | 'Biomass energy'
  | 'Compost and organic inputs'
  | 'Animal bedding or suitable feed'
  | 'Bio-based manufacturing'
  | 'Industrial raw materials';

export interface ThreadMessage {
  id: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  createdAt: string;
}

export interface QuoteThread {
  id: string;
  listingId: string;
  combinedGroupId?: string;
  listingTitle: string;
  categoryId: WasteCategoryId;
  farmerName: string;
  farmerId?: string;
  district: string;
  buyerId?: string;
  buyerName: string;
  organization: string;
  requestedQuantityTons: number;
  preferredInspectionDate: string;
  status: ThreadStatus;
  verifiedTransaction?: boolean;
  deliveryConfirmed?: boolean;
  deliveredQuantityTons?: number;
  reuseApplication?: ReuseApplicationType;
  completedAt?: string;
  deliveredAt?: string;
  messages: ThreadMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ListingAlertRule {
  id: string;
  categoryId: WasteCategoryId | 'all';
  district: string;
  minQuantityTons: number;
  createdAt: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  detail: string;
  listingId?: string;
  threadId?: string;
  read: boolean;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  role: 'farmer' | 'buyer' | 'other';
  contact: string;
  district: string;
  message: string;
  createdAt: string;
}

export type SortOption = 'newest' | 'quantity_desc' | 'quantity_asc' | 'available_soon';

export interface MarketplaceFilters {
  search: string;
  categoryId: WasteCategoryId | 'all';
  state?: string;
  district: string;
  minQuantityTons: number;
  quantityBand: QuantityBandFilter;
  availability: AvailabilityWindow | 'all';
  sortBy: SortOption;
}

export interface PlatformImpactMetrics {
  hasRealData: boolean;
  registeredFarmers: number;
  activeWasteListings: number;
  buyerInquiries: number;
  tradedTons: number;
  totalCatalogTons: number;
  totalCatalogListings: number;
}
