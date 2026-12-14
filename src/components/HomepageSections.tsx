import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Compass,
  Flame,
  Handshake,
  Leaf,
  MessageSquare,
  Recycle,
  Search,
  ShieldCheck,
  Sprout,
  Truck,
  Users,
} from 'lucide-react';
import { ASSETS, WASTE_CATEGORIES } from '../data/categories';
import { INDIA_STATES, getDistrictsForState } from '../data/indiaStates';
import {
  CategoryGroup,
  ContactSubmission,
  QuantityBandFilter,
  ReuseApplicationType,
  UserRole,
  WasteCategoryId,
} from '../types/marketplace';
import {
  EnvironmentalImpactSummary,
  RESIDUE_REUSE_APPLICATIONS,
} from '../utils/impactAnalytics';
import { validateContactInput } from '../utils/marketplaceLogic';
import { BotanicalPlate, EditorialImage } from './BrandVisuals';
import { Button, SectionHeader } from './ui/DesignSystem';

interface HomepageSectionsProps {
  environmentalImpact: EnvironmentalImpactSummary;
  onOpenImpactDashboard: () => void;
  onStartSelling: () => void;
  onExploreMarketplace: (
    categoryId?: WasteCategoryId,
    quantityBand?: QuantityBandFilter
  ) => void;
  onJoinAsRole: (role: UserRole) => void;
  onSubmitContact: (submission: Omit<ContactSubmission, 'id' | 'createdAt'>) => void;
}

type ProblemIconType = 'wheat' | 'factory' | 'farmer-support' | 'air-pollution';

function ProblemCardIcon({ type }: { type: ProblemIconType }) {
  switch (type) {
    case 'wheat':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-hidden="true">
          <path d="M9 24L21 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M23 24L11 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="18.5" cy="12" rx="1.6" ry="2.8" transform="rotate(35 18.5 12)" fill="currentColor" />
          <ellipse cx="15.5" cy="15.5" rx="1.6" ry="2.8" transform="rotate(35 15.5 15.5)" fill="currentColor" />
          <ellipse cx="12.5" cy="19" rx="1.6" ry="2.8" transform="rotate(35 12.5 19)" fill="currentColor" />
          <ellipse cx="13.5" cy="12" rx="1.6" ry="2.8" transform="rotate(-35 13.5 12)" fill="currentColor" />
          <ellipse cx="16.5" cy="15.5" rx="1.6" ry="2.8" transform="rotate(-35 16.5 15.5)" fill="currentColor" />
          <ellipse cx="19.5" cy="19" rx="1.6" ry="2.8" transform="rotate(-35 19.5 19)" fill="currentColor" />
        </svg>
      );
    case 'factory':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-hidden="true">
          <path d="M6 26V15L12 18V15L18 18V15L24 18V26H6Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M10 15V10H12.5V15" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M16 15V10H18.5V15" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M10.5 8C10.5 6.8 12 6.8 12.5 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M16.5 8C16.5 6.8 18 6.8 18.5 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="13" y="21" width="4" height="5" fill="currentColor" />
        </svg>
      );
    case 'farmer-support':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-hidden="true">
          <circle cx="16" cy="7.5" r="2.8" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 6.2V7.6L16.9 8.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="16" cy="15.5" r="2.7" fill="currentColor" />
          <path d="M11.2 24.5C11.2 21.6 13.3 19.8 16 19.8C18.7 19.8 20.8 21.6 20.8 24.5H11.2Z" fill="currentColor" />
          <rect x="6.5" y="13.5" width="4" height="5" rx="0.8" stroke="currentColor" strokeWidth="1.4" />
          <path d="M21.5 14.2H25.5V17.4H23.2L21.8 18.6V17.4H21.5V14.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case 'air-pollution':
      return (
        <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7" aria-hidden="true">
          <path
            d="M10.5 17.5H21.5C23.4 17.5 25 16 25 14.1C25 12.4 23.7 11 22 10.8C21.3 8.6 19.3 7 16.9 7C14.2 7 12 9 11.7 11.6C9.6 11.8 8 13.4 8 15.4C8 16.6 9.1 17.5 10.5 17.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M11 25C11 22.8 12.6 22 12.6 19.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M16 25C16 22.8 17.6 22 17.6 19.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M21 25C21 22.8 22.6 22 22.6 19.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
  }
}

const PROBLEM_STATEMENTS: { iconType: ProblemIconType; statement: string }[] = [
  {
    iconType: 'wheat',
    statement: 'Crop residue is burned instead of utilized.',
  },
  {
    iconType: 'factory',
    statement: 'Bioenergy plants struggle to secure reliable feedstock.',
  },
  {
    iconType: 'farmer-support',
    statement:
      'Farmers lack access to integrated support systems that improve farm productivity and long-term profitability.',
  },
  {
    iconType: 'air-pollution',
    statement: 'Air pollution and soil degradation continue to rise.',
  },
];

const SOLUTION_PILLARS = [
  {
    title: 'Sell Directly to Buyers',
    description:
      'Farmers can list their agricultural waste and connect directly with interested buyers.',
    icon: Handshake,
  },
  {
    title: 'Sell Different Types of Waste',
    description:
      'List paddy straw, sugarcane waste, coconut husks, arecanut husks and many other agricultural residues.',
    icon: Sprout,
  },
  {
    title: 'Small Farmers Can Sell Together',
    description:
      'Farmers with small quantities can combine their selling opportunities to reach more buyers while keeping their individual quantities separate.',
    icon: Users,
  },
  {
    title: 'See Our Environmental Impact',
    description:
      'Track how much agricultural waste is collected and reused through CropCircle.',
    icon: BarChart3,
  },
];

const FARMER_CAPABILITIES = [
  'Select from all 16 crop residue categories—or list any custom crop residue.',
  'List small quantities from 0.5 tonnes (500 kg) up to full bulk tonnage.',
  'Upload actual field photos of bales, husks, or stalks straight from your phone.',
  'No fixed rate lock-in—negotiate directly when buyers request a quote.',
  'Receive private platform messages and coordinate pickup cleanly offline.',
];

const BUYER_CAPABILITIES = [
  'Browse every agricultural residue category with zero restrictions.',
  'Filter by residue type, district, quantity band, and availability.',
  'Explore the interactive district supply map and compare lots side by side.',
  'Save favorite listings, publish sourcing demand, and create supply alerts.',
  'Message farmers or Combine & Sell pools directly inside CropCircle.',
];

const FOUR_STEP_PROCESS = [
  {
    step: '01',
    title: 'Farmer Lists Waste',
    detail:
      'Farmers register and upload their agricultural waste details, including category, quantity, pricing terms, and location.',
    icon: Sprout,
  },
  {
    step: '02',
    title: 'Buyer Discovers',
    detail:
      'Buyers browse available agricultural waste and search by category, district, quantity, and availability.',
    icon: Search,
  },
  {
    step: '03',
    title: 'Connect Directly',
    detail:
      'Interested buyers contact farmers through private messaging and send purchase enquiries.',
    icon: MessageSquare,
  },
  {
    step: '04',
    title: 'Deal & Trade',
    detail:
      'Farmers and buyers discuss the terms, coordinate pickup, and complete the transaction directly.',
    icon: Handshake,
  },
];

const REUSE_PATHWAY_META: {
  id: ReuseApplicationType;
  summary: string;
}[] = [
  {
    id: 'Biomass energy',
    summary: 'Briquettes, biomass pellets, and renewable thermal/power generation feedstock.',
  },
  {
    id: 'Compost and organic inputs',
    summary: 'Aerobic composting, mulching, and nutrient-rich soil amendments.',
  },
  {
    id: 'Animal bedding or suitable feed',
    summary: 'Dry livestock bedding or region-appropriate fodder where suitable.',
  },
  {
    id: 'Bio-based manufacturing',
    summary: 'Pulp, paperboard, coir fiber, particleboard, and molded tableware.',
  },
  {
    id: 'Industrial raw materials',
    summary: 'Silica-rich ash, activated carbon, packaging fillers, and industrial inputs.',
  },
];

const CIRCULAR_ECONOMY_STEPS = [
  {
    step: '01',
    title: 'Farm',
    caption: 'Post-harvest fields across Indian farming districts.',
  },
  {
    step: '02',
    title: 'Agricultural Residue',
    caption: 'Measured lots from 0.5 MT up to bulk tonnage.',
  },
  {
    step: '03',
    title: 'CropCircle Marketplace',
    caption: 'Direct discovery, Combine & Sell pooling, and messaging.',
  },
  {
    step: '04',
    title: 'Buyer',
    caption: 'Biomass units, mills, composters, and agro-processors.',
  },
  {
    step: '05',
    title: 'Productive Reuse',
    caption: 'Confirmed delivery into energy, compost, or bio-products.',
  },
];

const ADVANTAGES = [
  {
    num: '01',
    title: 'All agricultural residues included',
    detail:
      'From rice straw, wheat straw, and corn stover to coconut shells, cotton stalks, bagasse, coconut husk, and other crop residues.',
  },
  {
    num: '02',
    title: 'No misleading fixed rates',
    detail:
      'Market rates fluctuate by season and moisture. CropCircle uses direct quote inquiries so farmers and buyers agree on fair current terms.',
  },
  {
    num: '03',
    title: 'Location & quantity filtering',
    detail:
      'Pinpoint supply by district, regional supply map, available tonnes, and ready-to-pickup dates.',
  },
  {
    num: '04',
    title: 'Built for phones in the field',
    detail:
      'Fast-loading, mobile-first design so farmers can upload residue photos and reply to buyer messages directly from rural connections.',
  },
  {
    num: '05',
    title: 'Side-by-side comparison & saved lists',
    detail:
      'Buyers can bookmark promising lots, compare quantities and transport terms in one view, and set alerts for new matching listings.',
  },
  {
    num: '06',
    title: 'Verified farmer profiles & clean messaging',
    detail:
      'Clear verification indicators and threaded platform messaging inspire trust while keeping personal contact details protected.',
  },
];

const CATEGORY_TABS: { id: CategoryGroup; label: string }[] = [
  { id: 'all', label: 'All (16)' },
  { id: 'cereal', label: 'Cereal & Grain' },
  { id: 'cash-crops', label: 'Cash Crops' },
  { id: 'plantation-oilseed', label: 'Plantation & Other' },
];

export function HomepageSections({
  environmentalImpact,
  onOpenImpactDashboard,
  onStartSelling,
  onExploreMarketplace,
  onJoinAsRole,
  onSubmitContact,
}: HomepageSectionsProps) {
  const [selectedGroup, setSelectedGroup] = useState<CategoryGroup>('all');
  const [selectedImpactResidue, setSelectedImpactResidue] =
    useState<WasteCategoryId>('paddy-straw');
  const [contactState, setContactState] = useState<string>('');
  const [contactForm, setContactForm] = useState({
    name: '',
    role: 'farmer' as 'farmer' | 'buyer' | 'other',
    contact: '',
    district: '',
    message: '',
  });
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});
  const [contactSent, setContactSent] = useState(false);

  const visibleCategories = useMemo(() => {
    if (selectedGroup === 'all') return WASTE_CATEGORIES;
    return WASTE_CATEGORIES.filter((cat) => cat.group === selectedGroup);
  }, [selectedGroup]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateContactInput({
      name: contactForm.name,
      contact: contactForm.contact,
      message: contactForm.message,
    });
    if (!contactState) {
      errs.state = 'Please select your state.';
    }
    setContactErrors(errs);
    if (Object.keys(errs).length > 0) return;

    onSubmitContact(contactForm);
    setContactSent(true);
    setContactState('');
    setContactForm({
      name: '',
      role: 'farmer',
      contact: '',
      district: '',
      message: '',
    });
  };

  return (
    <div id="top">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[680px] lg:min-h-[740px] flex items-center overflow-hidden bg-[#1B1F1D]">
        <img
          src={ASSETS.heroFields}
          alt="Harvested paddy fields in India at golden hour with an Indian farmer examining bundled agricultural straw"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8 lg:pt-36 lg:pb-24">
          <div className="max-w-3xl hero-reveal">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#D9A441] mb-4">
              Indian Agricultural Residue Marketplace · Turning Agricultural Waste into Wealth
            </p>

            <h1 className="font-[family-name:var(--font-display)] text-[clamp(2.45rem,4.9vw,4.3rem)] font-extrabold leading-[1.06] tracking-tight text-[#FFFFFF]">
              From Waste
              <br />
              to Wealth,
              <br />
              <span className="text-[#D9A441]">for Farmers&apos; Health</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[#E9F3E9]/95">
              Building healthier soil for future generations by transforming every harvest&apos;s
              crop residue into cleaner air, thriving farmland, and lasting prosperity for
              India&apos;s farmers.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button variant="accent" size="lg" onClick={onStartSelling}>
                <span>List Agricultural Waste</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <button
                type="button"
                onClick={() => onExploreMarketplace()}
                className="cc-btn min-h-[50px] border border-[#FFFFFF]/45 bg-[#103B29]/45 hover:bg-[#FFFFFF]/15 text-[#FFFFFF] px-6 py-3 text-sm sm:text-base whitespace-nowrap shrink-0 backdrop-blur-xs"
              >
                <span>Explore Marketplace</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-12 border-t border-[#FFFFFF]/20 pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-sm text-[#E9F3E9]">
              <div className="sm:pr-4 sm:border-r sm:border-[#FFFFFF]/20">
                <span className="font-semibold text-[#FFFFFF]">All 16+ Residue Types Supported</span>
              </div>
              <div className="sm:pr-4 sm:border-r sm:border-[#FFFFFF]/20">
                <span className="font-semibold text-[#FFFFFF]">Contact for Pricing · Negotiable</span>
              </div>
              <div>
                <span className="font-semibold text-[#FFFFFF]">Smallholder Lots From 0.5 MT</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. AGRICULTURAL WASTE PROBLEM SECTION */}
      <section id="about" className="bg-[#F8FAF6] py-20 lg:py-28 border-b border-[#E2E9E2] scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A] mb-3">
                  THE PROBLEM WE ARE SOLVING
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#174D35] leading-[1.15] text-balance">
                  Agriculture Has an Untapped Opportunity
                </h2>
              </div>

              <EditorialImage
                src={ASSETS.problemBurning}
                alt="Agricultural crop residue burning in open farmland after harvest"
                className="aspect-[4/3] lg:flex-1 rounded-[16px] border border-[#E2E9E2] shadow-md"
                fallbackTitle="Crop Residue Burning"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {PROBLEM_STATEMENTS.map((point) => (
                  <article
                    key={point.iconType}
                    className="cc-card p-6 sm:p-7 flex flex-col items-center justify-center text-center"
                  >
                    <div className="h-14 w-14 rounded-full border border-[#D49A3A] bg-[#FDF5E8] text-[#C97C14] flex items-center justify-center shrink-0">
                      <ProblemCardIcon type={point.iconType} />
                    </div>
                    <h3 className="mt-4 font-[family-name:var(--font-display)] text-base sm:text-lg font-semibold text-[#202B24] leading-snug">
                      {point.statement}
                    </h3>
                  </article>
                ))}
              </div>

              <div className="mt-8 cc-card bg-[#E9F3E9]/65 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm sm:text-base font-medium text-[#174D35] max-w-xl">
                  Explore live supply across all residue categories with transparent tonnage,
                  district location, and availability dates—and request quotes directly.
                </p>
                <button
                  type="button"
                  onClick={() => onExploreMarketplace()}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#174D35] hover:text-[#36865A] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Browse Available Residue</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CROPCIRCLE SOLUTION SECTION */}
      <section className="bg-[#FFFFFF] py-20 lg:py-24 border-b border-[#E2E9E2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="The CropCircle Solution"
            title="A Connected Agricultural Residue Ecosystem for India"
            description="CropCircle replaces fragmented residue disposal with a direct, transparent marketplace linking farms of every size with verified industrial demand."
            action={
              <Button variant="primary" onClick={() => onExploreMarketplace()}>
                <span>Open Marketplace</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            }
          />

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SOLUTION_PILLARS.map((pillar) => {
              const PillarIcon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="cc-card-interactive p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#E9F3E9] text-[#174D35]">
                      <PillarIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#68766D]">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FARMER AND BUYER BENEFITS */}
      <section className="bg-[#E9F3E9] py-20 lg:py-28 border-b border-[#E2E9E2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Built for Farmers & Buyers"
            title="One Marketplace. Connecting Two Worlds."
            description="Designed around clear, mobile-friendly workflows for farmers listing post-harvest material and industrial buyers sourcing consistent regional biomass."
          />

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="flex flex-col justify-between bg-[#174D35] text-[#FFFFFF] rounded-[16px] overflow-hidden shadow-lg">
              <div>
                <EditorialImage
                  src={ASSETS.coconutHusk}
                  alt="Stacked sun-dried coconut husks at an Indian farm ready for direct buyer pickup"
                  className="aspect-[16/9] w-full"
                  fallbackTitle="For Farmers"
                />
                <div className="p-7 sm:p-9">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D9A441]">
                    FOR FARMERS
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                    List Residue From the Field in Minutes
                  </h3>
                  <ul className="mt-6 space-y-3.5 text-sm sm:text-base text-[#E9F3E9]">
                    {FARMER_CAPABILITIES.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <Check
                          className="h-4 w-4 mt-1 shrink-0 text-[#D9A441]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-7 pb-8 sm:px-9 sm:pb-9">
                <Button variant="accent" size="md" onClick={onStartSelling}>
                  <span>List Agricultural Waste</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="cc-card flex flex-col justify-between overflow-hidden">
              <div>
                <EditorialImage
                  src={ASSETS.sugarcaneBagasse}
                  alt="Fibrous sugarcane bagasse and bundled cane trash ready for industrial buyers"
                  className="aspect-[16/9] w-full"
                  fallbackTitle="For Biomass Buyers"
                />
                <div className="p-7 sm:p-9">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A]">
                    FOR BUYERS
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[#174D35]">
                    Discover Supply &amp; Request Direct Quotes
                  </h3>
                  <ul className="mt-6 space-y-3.5 text-sm sm:text-base text-[#202B24]">
                    {BUYER_CAPABILITIES.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <Check
                          className="h-4 w-4 mt-1 shrink-0 text-[#36865A]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-7 pb-8 sm:px-9 sm:pb-9">
                <Button variant="primary" size="md" onClick={() => onExploreMarketplace()}>
                  <span>Find Agricultural Waste</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. AGRICULTURAL WASTE CATEGORY CARDS (ALL 16 RESIDUES, NO LIMITS) */}
      <section
        id="waste-categories"
        className="bg-[#FFFFFF] py-20 lg:py-28 border-b border-[#E2E9E2] scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A] mb-3">
                Complete Residue Directory · No Restrictions
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#174D35] leading-[1.15] text-balance">
                All Agricultural Residue Types Welcome
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#68766D]">
                Every major crop residue is openly accessible for listing and discovery—from paddy
                and wheat straw to coconut shells, cotton stalks, bagasse, husks, and custom farm
                by-products.
              </p>
            </div>

            {/* Category Group Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter residue directory by crop group"
              className="flex flex-wrap lg:flex-nowrap shrink-0 items-center gap-1 rounded-[12px] border border-[#E2E9E2] bg-[#F8FAF6] p-1 self-start lg:self-auto"
            >
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedGroup === tab.id}
                  onClick={() => setSelectedGroup(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-[10px] transition-colors whitespace-nowrap cursor-pointer ${
                    selectedGroup === tab.id
                      ? 'bg-[#174D35] text-[#FFFFFF] shadow-xs'
                      : 'text-[#68766D] hover:text-[#174D35]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="all-residue-categories-grid"
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {visibleCategories.map((category) => (
              <article
                key={category.id}
                className="cc-card-interactive group flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    {category.imageUrl ? (
                      <EditorialImage
                        src={category.imageUrl}
                        alt={`${category.name} agricultural residue`}
                        className="h-full w-full"
                        imgClassName={`${category.imageClassName || ''} transition-transform duration-300 group-hover:scale-[1.03]`}
                        fallbackTitle={category.name}
                      />
                    ) : (
                      <BotanicalPlate
                        variant={category.botanicalVariant || 'other'}
                        title={category.name}
                        regions={category.keyRegions}
                      />
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                      {category.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#68766D]">
                      {category.shortDescription}
                    </p>
                    <p className="mt-3 text-xs text-[#68766D] leading-relaxed">
                      {category.typicalUses}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3.5 border-t border-[#E2E9E2] flex items-center justify-between gap-2 bg-[#F8FAF6]/60">
                  <span className="text-xs font-medium text-[#68766D]">
                    Contact for pricing
                  </span>
                  <button
                    type="button"
                    onClick={() => onExploreMarketplace(category.id)}
                    aria-label={`Explore ${category.name} listings`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174D35] hover:text-[#36865A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Explore</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW CROPCIRCLE WORKS: 4-STEP VISUAL TIMELINE */}
      <section
        id="how-it-works"
        className="bg-[#F8FAF6] py-20 lg:py-28 border-b border-[#E2E9E2] scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Simple 4-Step Process"
            title="How CropCircle Works"
            description="Connecting India's farmers and agricultural waste buyers in four clear, direct steps."
          />

          <div className="mt-14 relative">
            {/* Desktop Horizontal Timeline Track */}
            <div
              className="hidden lg:block absolute top-[48px] left-10 right-10 h-px bg-[#36865A]/30"
              aria-hidden="true"
            />

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
              {FOUR_STEP_PROCESS.map((item, idx) => {
                const StepIcon = item.icon;
                const isLast = idx === FOUR_STEP_PROCESS.length - 1;
                return (
                  <li key={item.step} className="relative flex">
                    <article className="cc-card-interactive group relative flex w-full flex-col p-6 sm:p-7">
                      <div className="flex items-center justify-between gap-3">
                        <div className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#E9F3E9] text-[#174D35] border border-[#36865A]/20 transition-colors duration-200 group-hover:bg-[#174D35] group-hover:text-[#FFFFFF]">
                          <StepIcon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                        </div>
                        <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-wider text-[#36865A] tabular-nums">
                          STEP {item.step}
                        </span>
                      </div>

                      <h3 className="mt-6 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35] leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#68766D]">
                        {item.detail}
                      </p>

                      <div className="mt-auto pt-5" aria-hidden="true">
                        <div className="h-0.5 w-10 rounded-full bg-[#36865A]/35 transition-all duration-300 group-hover:w-16 group-hover:bg-[#174D35]" />
                      </div>
                    </article>

                    {!isLast && (
                      <div
                        aria-hidden="true"
                        className="hidden lg:flex absolute -right-[22px] top-[48px] -translate-y-1/2 z-20 h-7 w-7 items-center justify-center rounded-full border border-[#36865A]/35 bg-[#FFFFFF] text-[#174D35] shadow-xs"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-12 pt-8 border-t border-[#E2E9E2] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <p className="text-sm sm:text-base font-medium text-[#174D35] max-w-xl">
              Ready to get started? Register your farm to list agricultural waste or explore live
              listings across India.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Button variant="primary" onClick={() => onJoinAsRole('farmer')}>
                <span>Start Selling</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="outline" onClick={() => onExploreMarketplace()}>
                <span>Find Agricultural Waste</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SMALL FARMER SELLING SYSTEM */}
      <section
        id="small-farmer-selling"
        className="bg-[#E9F3E9] py-20 lg:py-28 border-b border-[#E2E9E2] scroll-mt-20"
      >
        <div id="small-farmers" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & CTA */}
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A] mb-3">
                Small Farmer Selling System · Starting From 0.5 Tonnes
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#174D35] leading-[1.15] text-balance">
                Small Farmer? Your Waste Has Value Too!
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#202B24]/85">
                Even if you have only 1, 2, 3 or 4 tonnes of agricultural residue, CropCircle
                helps you discover buyers and connect with nearby farmers to create larger selling
                opportunities.
              </p>

              <ul className="mt-6 space-y-3 text-sm sm:text-base text-[#202B24]">
                <li className="flex items-start gap-3">
                  <Check className="h-4 w-4 mt-1 shrink-0 text-[#36865A]" aria-hidden="true" />
                  <span>
                    List small quantities starting from 0.5 tonnes (500 kg) with quick selectors or
                    custom kg/tonne entry.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-4 w-4 mt-1 shrink-0 text-[#36865A]" aria-hidden="true" />
                  <span>
                    Opt into <strong>Combine &amp; Sell</strong> only with your consent—preserving
                    every farmer&apos;s individual quantity and ownership.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="h-4 w-4 mt-1 shrink-0 text-[#36865A]" aria-hidden="true" />
                  <span>
                    Transparent pickup location and transport arrangement details shown upfront.
                  </span>
                </li>
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button variant="primary" size="lg" onClick={onStartSelling}>
                  <span>Sell Your Waste</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => onExploreMarketplace(undefined, 'small')}
                >
                  <span>Browse Small &amp; Grouped Lots</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Right Visual: Combine & Sell Breakdown Card */}
            <div className="lg:col-span-6">
              <div className="cc-card p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E9E2] pb-4">
                  <div className="flex items-center gap-3">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#E9F3E9] text-[#174D35]">
                      <Users className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                        Combine &amp; Sell Example
                      </p>
                      <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                        Nearby Farmers Pooling Paddy Straw
                      </h3>
                    </div>
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#36865A]">
                    Consent Required
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {[
                    { farmer: 'Farmer A', qty: '2 tonnes', detail: 'Individual ownership preserved' },
                    { farmer: 'Farmer B', qty: '3 tonnes', detail: 'Individual ownership preserved' },
                    { farmer: 'Farmer C', qty: '4 tonnes', detail: 'Individual ownership preserved' },
                  ].map((row) => (
                    <div
                      key={row.farmer}
                      className="flex items-center justify-between gap-4 rounded-[12px] border border-[#E2E9E2] bg-[#F8FAF6] px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#174D35]">{row.farmer}</p>
                        <p className="text-xs text-[#68766D]">{row.detail}</p>
                      </div>
                      <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-[#174D35] shrink-0 tabular-nums">
                        {row.qty}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-[12px] bg-[#174D35] text-[#FFFFFF] px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#D9A441] font-semibold">
                      Combined Buyer Opportunity
                    </p>
                    <p className="mt-0.5 text-xs text-[#E9F3E9]">
                      Same residue type · Same nearby district
                    </p>
                  </div>
                  <p className="font-[family-name:var(--font-mono)] text-2xl font-bold text-[#D9A441] shrink-0 tabular-nums">
                    9 tonnes
                  </p>
                </div>

                <div className="mt-4 flex items-start gap-2.5 text-xs text-[#68766D]">
                  <Truck className="h-4 w-4 text-[#36865A] shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    Transportation arrangement, pickup location, and any estimated transport cost
                    are shown transparently. CropCircle never guarantees buyers or free
                    transportation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. OUR IMPACT — ENVIRONMENTAL IMPACT STATISTICS */}
      <section
        id="our-impact"
        className="bg-[#174D35] text-[#FFFFFF] py-20 lg:py-28 scroll-mt-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D9A441] mb-3">
                Our Impact · Verified Platform Data
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#FFFFFF] leading-[1.12] text-balance">
                Every Tonne Counts. Every Connection Creates Impact.
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#E9F3E9]/90">
                CropCircle connects farmers and industries to give agricultural residue a productive
                use, reduce unmanaged agricultural waste and support a more sustainable future.
              </p>
            </div>
            <div className="shrink-0">
              <Button
                variant="accent"
                size="lg"
                onClick={onOpenImpactDashboard}
                data-testid="open-impact-dashboard-cta"
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                <span>Explore Environmental Impact Dashboard</span>
              </Button>
            </div>
          </div>

          {/* 4 Dynamic Impact Cards — strictly driven by verified database records */}
          <div
            data-testid="homepage-impact-cards"
            className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {[
              {
                testId: 'impact-card-recovered',
                label: 'Agricultural Waste Recovered',
                hasValue: environmentalImpact.totalSoldTons > 0,
                value: `${environmentalImpact.totalSoldTons} MT`,
                description:
                  'Total tonnes of agricultural residue recorded as successfully collected or traded through verified transactions.',
              },
              {
                testId: 'impact-card-farmers',
                label: 'Farmers Empowered',
                hasValue: environmentalImpact.farmersEmpowered > 0,
                value: `${environmentalImpact.farmersEmpowered}`,
                description:
                  'Unique farmers with at least one verified completed transaction.',
              },
              {
                testId: 'impact-card-connections',
                label: 'Buyer Connections',
                hasValue: environmentalImpact.buyerConnections > 0,
                value: `${environmentalImpact.buyerConnections}`,
                description:
                  'Number of successful verified farmer–buyer connections completed on CropCircle.',
              },
              {
                testId: 'impact-card-reused',
                label: 'Waste Reused',
                hasValue: environmentalImpact.totalDeliveredTons > 0,
                value: `${environmentalImpact.totalDeliveredTons} MT`,
                description:
                  'Total tonnes of agricultural residue delivered for productive reuse, counted only where delivery is confirmed.',
              },
            ].map((card) => (
              <div
                key={card.testId}
                data-testid={card.testId}
                className="bg-[#103B29] border border-[#FFFFFF]/15 rounded-[16px] p-6 flex flex-col justify-between transition-colors hover:border-[#D9A441]/60"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A441]">
                    {card.label}
                  </p>
                  {card.hasValue ? (
                    <p className="mt-3 font-[family-name:var(--font-mono)] text-3xl sm:text-4xl font-bold text-[#FFFFFF] tabular-nums">
                      {card.value}
                    </p>
                  ) : (
                    <p className="mt-3 text-base font-semibold text-[#FFFFFF]/90">
                      No verified impact data yet
                    </p>
                  )}
                </div>
                <p className="mt-4 text-xs leading-relaxed text-[#CFE0D6] border-t border-[#FFFFFF]/10 pt-3">
                  {card.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#CFE0D6] border-b border-[#FFFFFF]/15 pb-8">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#D9A441] shrink-0" aria-hidden="true" />
              All four figures come exclusively from real stored database records — cancelled
              enquiries, duplicates, and unverified deliveries are excluded.
            </span>
            <button
              type="button"
              onClick={onOpenImpactDashboard}
              className="font-semibold text-[#D9A441] hover:underline underline-offset-4 cursor-pointer"
            >
              View calculation methodology &amp; live charts →
            </button>
          </div>

          {/* 4 Visual Environmental Impact Explanation Sections */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* A. REDUCING CROP RESIDUE BURNING */}
            <article className="bg-[#FFFFFF] text-[#202B24] rounded-[16px] p-7 border border-[#E2E9E2] shadow-md">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-[12px] bg-[#E9F3E9] text-[#174D35] flex items-center justify-center shrink-0">
                  <Flame className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                    A · Reducing Crop Residue Burning
                  </p>
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                    Practical Market Alternatives to Open-Field Burning
                  </h3>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#68766D]">
                When harvest windows are tight, farmers often face few workable ways to clear
                leftover straw and stalks before the next sowing cycle. Connecting farmers directly
                with local buyers creates a practical commercial alternative to open-field
                burning—helping protect rural air quality and topsoil organic life.
              </p>
              <div className="mt-5 rounded-[12px] bg-[#F8FAF6] border border-[#E2E9E2] p-4 text-xs text-[#68766D] leading-relaxed">
                <strong className="text-[#174D35]">Honest accounting:</strong> Not all agricultural
                residue would otherwise be burned—some is already used for fodder, mulching, or
                composting. Our Impact Dashboard clearly separates confirmed deliveries from
                conservative environmental estimates.
              </div>
            </article>

            {/* C. SUPPORTING FARMERS */}
            <article className="bg-[#FFFFFF] text-[#202B24] rounded-[16px] p-7 border border-[#E2E9E2] shadow-md">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-[12px] bg-[#E9F3E9] text-[#174D35] flex items-center justify-center shrink-0">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                    C · Supporting Farmers
                  </p>
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                    Built for Both Smallholders &amp; Larger Farms
                  </h3>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#68766D]">
                CropCircle improves local visibility so farmers across India can discover
                industrial buyers directly without opaque rate locks.
              </p>
              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#202B24]">
                {[
                  {
                    title: 'Direct Buyer Access',
                    body: 'Message biomass plants, mills, and processors directly in-platform.',
                  },
                  {
                    title: 'Small Quantities Welcome',
                    body: 'List starting from 0.5 tonnes (1–4 MT and up) with flexible units.',
                  },
                  {
                    title: 'Consent-Based Group Selling',
                    body: 'Combine & Sell pools nearby small lots while keeping ownership clear.',
                  },
                  {
                    title: 'District Visibility',
                    body: 'Surface farm supply by district, crop type, and readiness.',
                  },
                ].map((item) => (
                  <li
                    key={item.title}
                    className="rounded-[12px] bg-[#F8FAF6] border border-[#E2E9E2] p-3.5"
                  >
                    <p className="font-semibold text-[#174D35]">{item.title}</p>
                    <p className="mt-1 text-[#68766D] leading-relaxed">{item.body}</p>
                  </li>
                ))}
              </ul>
            </article>

            {/* B. PROMOTING RESOURCE REUSE */}
            <article className="lg:col-span-2 bg-[#FFFFFF] text-[#202B24] rounded-[16px] p-7 border border-[#E2E9E2] shadow-md">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-[12px] bg-[#E9F3E9] text-[#174D35] flex items-center justify-center shrink-0">
                    <Recycle className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                      B · Promoting Resource Reuse
                    </p>
                    <h3 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                      Residue-Appropriate Industrial &amp; Agricultural Applications
                    </h3>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor="impact-reuse-residue-select"
                    className="text-xs font-semibold text-[#174D35] whitespace-nowrap"
                  >
                    Inspect residue type:
                  </label>
                  <select
                    id="impact-reuse-residue-select"
                    value={selectedImpactResidue}
                    onChange={(e) =>
                      setSelectedImpactResidue(e.target.value as WasteCategoryId)
                    }
                    className="cc-input !min-h-[38px] !w-auto px-3 py-1.5 text-xs font-semibold text-[#174D35]"
                  >
                    {WASTE_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="mt-3 text-xs text-[#68766D]">
                Showing only applications scientifically and practically appropriate for{' '}
                <strong className="text-[#174D35]">
                  {WASTE_CATEGORIES.find((c) => c.id === selectedImpactResidue)?.name ??
                    selectedImpactResidue}
                </strong>
                . Non-applicable pathways are clearly marked as not recommended for this residue.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {REUSE_PATHWAY_META.map((pathway) => {
                  const isAppropriate =
                    RESIDUE_REUSE_APPLICATIONS[selectedImpactResidue].includes(pathway.id);
                  return (
                    <div
                      key={pathway.id}
                      className={`rounded-[12px] border p-4 transition-colors ${
                        isAppropriate
                          ? 'bg-[#E9F3E9]/50 border-[#36865A]/45'
                          : 'bg-[#F8FAF6] border-[#E2E9E2] opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Leaf
                          className={`h-4 w-4 shrink-0 ${
                            isAppropriate ? 'text-[#36865A]' : 'text-[#8E9B93]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider ${
                            isAppropriate ? 'text-[#174D35]' : 'text-[#68766D]'
                          }`}
                        >
                          {isAppropriate ? 'Appropriate' : 'Not Typical'}
                        </span>
                      </div>
                      <h4 className="mt-2.5 text-sm font-bold text-[#174D35] leading-snug">
                        {pathway.id}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#68766D]">
                        {pathway.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </article>

            {/* D. SUPPORTING A CIRCULAR ECONOMY */}
            <article className="lg:col-span-2 bg-[#103B29] border border-[#FFFFFF]/15 rounded-[16px] p-7">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D9A441]">
                    D · Supporting a Circular Economy
                  </p>
                  <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#FFFFFF]">
                    From Harvested Field to Productive Reuse
                  </h3>
                </div>
                <p className="text-xs text-[#CFE0D6] max-w-md">
                  Closing the loop between rural biomass supply and verified industrial recovery
                  across India.
                </p>
              </div>

              <ol className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {CIRCULAR_ECONOMY_STEPS.map((node, idx) => (
                  <li
                    key={node.step}
                    className="relative bg-[#174D35] border border-[#FFFFFF]/15 rounded-[12px] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#D9A441]">
                        {node.step}
                      </span>
                      {idx < CIRCULAR_ECONOMY_STEPS.length - 1 && (
                        <ArrowRight
                          className="h-4 w-4 text-[#D9A441] hidden lg:block"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <h4 className="mt-2 font-[family-name:var(--font-display)] text-base font-bold text-[#FFFFFF]">
                      {node.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[#CFE0D6]">{node.caption}</p>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        </div>
      </section>

      {/* 9. WHY CHOOSE CROPCIRCLE */}
      <section className="bg-[#F8FAF6] py-20 lg:py-28 border-b border-[#E2E9E2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Why Choose CropCircle"
            title="Practical Infrastructure Built Around Farmers"
            description="Every detail of CropCircle is designed for clarity, transparent market negotiation, and dependable rural-to-industrial logistics."
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ADVANTAGES.map((adv) => (
              <div key={adv.num} className="cc-card-interactive p-7">
                <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#D9A441] tabular-nums">
                  {adv.num}
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                  {adv.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#68766D]">{adv.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FINAL CALL TO ACTION */}
      <section className="bg-[#E9F3E9] py-20 lg:py-24 border-b border-[#E2E9E2]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A] mb-3">
            Get Started Today
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-5xl font-extrabold tracking-tight text-[#174D35] leading-[1.12] text-balance mx-auto max-w-2xl">
            Your Agricultural Residue Has Real Value.
          </h2>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#202B24]/85 max-w-2xl mx-auto">
            List your post-harvest crop residue without fixed-rate lock-ins, or browse verified
            supply across India and request quotes directly.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Button variant="primary" size="lg" onClick={onStartSelling}>
              <span>List Agricultural Waste</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => onJoinAsRole('buyer')}>
              <span>Join as a Buyer</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* 11. CONTACT SECTION */}
      <section id="contact" className="bg-[#FFFFFF] py-20 lg:py-24 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A] mb-3">
                Contact CropCircle
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-[#174D35] leading-[1.15]">
                Need Help Listing or Sourcing Residue?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#68766D]">
                Send an inquiry directly through the platform for farmer onboarding, bulk biomass
                sourcing assistance, or custom crop residue categories.
              </p>

              <dl className="mt-8 space-y-4 border-t border-[#E2E9E2] pt-6 text-sm">
                <div>
                  <dt className="font-semibold text-[#174D35]">Coverage</dt>
                  <dd className="mt-1 text-[#68766D]">India (initial supply network in Karnataka)</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#174D35]">Privacy &amp; Direct Messaging</dt>
                  <dd className="mt-1 text-[#68766D]">
                    All farmer-buyer discussions happen inside CropCircle messaging so personal
                    phone numbers are never publicly exposed.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7 cc-card bg-[#F8FAF6] p-6 sm:p-8">
              {contactSent ? (
                <div role="status" className="py-8 text-center">
                  <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                    Inquiry Received
                  </p>
                  <p className="mt-2 text-sm text-[#68766D] max-w-md mx-auto">
                    Thank you for contacting CropCircle. Your message has been saved.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    className="mt-6 text-sm font-semibold text-[#174D35] underline underline-offset-4 cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="Your name"
                        className="cc-input px-3.5 py-2.5"
                      />
                      {contactErrors.name && (
                        <p className="mt-1 text-xs text-red-700">{contactErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-role"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        I am a
                      </label>
                      <select
                        id="contact-role"
                        value={contactForm.role}
                        onChange={(e) =>
                          setContactForm({
                            ...contactForm,
                            role: e.target.value as 'farmer' | 'buyer' | 'other',
                          })
                        }
                        className="cc-input px-3.5 py-2.5"
                      >
                        <option value="farmer">Farmer / FPO</option>
                        <option value="buyer">Industrial / Biomass Buyer</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-info"
                      className="block text-sm font-medium text-[#202B24] mb-1.5"
                    >
                      Email or Preferred Reply Contact
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      value={contactForm.contact}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, contact: e.target.value })
                      }
                      placeholder="How should we reply?"
                      className="cc-input px-3.5 py-2.5"
                    />
                    {contactErrors.contact && (
                      <p className="mt-1 text-xs text-red-700">{contactErrors.contact}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-state"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        State
                      </label>
                      <select
                        id="contact-state"
                        value={contactState}
                        onChange={(e) => {
                          const nextState = e.target.value;
                          setContactState(nextState);
                          const districts = nextState ? getDistrictsForState(nextState) : [];
                          setContactForm({
                            ...contactForm,
                            district: districts[0] ?? '',
                          });
                        }}
                        className="cc-input px-3.5 py-2.5"
                      >
                        <option value="">Select State</option>
                        {INDIA_STATES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                      {contactErrors.state && (
                        <p className="mt-1 text-xs text-red-700">{contactErrors.state}</p>
                      )}
                    </div>

                    {contactState && (
                      <div>
                        <label
                          htmlFor="contact-district"
                          className="block text-sm font-medium text-[#202B24] mb-1.5"
                        >
                          District
                        </label>
                        <select
                          id="contact-district"
                          value={contactForm.district}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, district: e.target.value })
                          }
                          className="cc-input px-3.5 py-2.5"
                        >
                          {getDistrictsForState(contactState).map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#202B24] mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
                      placeholder="Share your agricultural residue type, district, or sourcing needs..."
                      className="cc-input !min-h-[96px] px-3.5 py-2.5"
                    />
                    {contactErrors.message && (
                      <p className="mt-1 text-xs text-red-700">{contactErrors.message}</p>
                    )}
                  </div>

                  <Button type="submit" variant="primary" size="md">
                    <span>Send Message</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
