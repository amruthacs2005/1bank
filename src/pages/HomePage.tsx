import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { formatCompactINR } from '../utils/finance.ts';
import { EligibilityCheckerWidget } from '../components/EligibilityCheckerWidget.tsx';
import { EmiCalculatorWidget } from '../components/EmiCalculatorWidget.tsx';
import {
  GENERATED_MEDIA,
  HowItWorksIllustration,
  LOAN_CATEGORY_IMAGE_MAP,
  LoanCategoryIllustration,
  ResilientImage,
  WhyChooseIllustration,
} from '../components/FintechIllustrations.tsx';
import {
  AnimatedNumber,
  Parallax3DStage,
  RevealSection,
  StaggerItem,
  Tilt3DCard,
} from '../components/MotionPrimitives.tsx';
import { DEMO_TESTIMONIALS } from '../data/catalog.ts';
import type { FinancialArticle, LoanCategory } from '../types/bank.ts';

interface HomePageProps {
  navigate: (path: string) => void;
  onStartApplication: (loanType?: string, amount?: number, tenureMonths?: number) => void;
}

interface HeroVaultSlide {
  slug: string;
  label: string;
  headline: string;
  rate: number;
  defaultTenure: number;
  maxAmount: number;
  image: string;
  alt: string;
  highlight: string;
}

const HERO_VAULT_SLIDES: HeroVaultSlide[] = [
  {
    slug: 'personal-loan',
    label: 'Personal',
    headline: '1BANK Flexi Signature',
    rate: 10.49,
    defaultTenure: 36,
    maxAmount: 2500000,
    image: GENERATED_MEDIA.heroSculptural,
    alt: '1BANK 3D rose-quartz and champagne smart lending cards floating above blush stone',
    highlight: 'Zero collateral · 12–60 months',
  },
  {
    slug: 'home-loan',
    label: 'Home',
    headline: '1BANK Prime Residence',
    rate: 8.35,
    defaultTenure: 240,
    maxAmount: 10000000,
    image: GENERATED_MEDIA.homeLoan,
    alt: '1BANK architectural blush-rose home finance 3D illustration',
    highlight: 'Up to 30 years · Floating APR',
  },
  {
    slug: 'business-loan',
    label: 'Business',
    headline: '1BANK MSME Growth',
    rate: 11.75,
    defaultTenure: 48,
    maxAmount: 5000000,
    image: GENERATED_MEDIA.businessLoan,
    alt: '1BANK brushed rose-copper ascending business growth bars and tablet',
    highlight: 'GST-backed · Working capital',
  },
  {
    slug: 'education-loan',
    label: 'Education',
    headline: '1BANK Global Scholars',
    rate: 9.15,
    defaultTenure: 84,
    maxAmount: 5000000,
    image: GENERATED_MEDIA.educationLoan,
    alt: '1BANK blush ceramic academic volumes and rose-quartz prism',
    highlight: 'Study moratorium · Global universities',
  },
];

type MarketplaceFilter = 'all' | 'personal' | 'property' | 'mobility' | 'business';

const MARKETPLACE_FILTERS: { id: MarketplaceFilter; label: string }[] = [
  { id: 'all', label: 'All Offers' },
  { id: 'personal', label: 'Personal & Gold' },
  { id: 'property', label: 'Home & Property' },
  { id: 'mobility', label: 'Auto & Mobility' },
  { id: 'business', label: 'Business & Study' },
];

function matchesFilter(cat: LoanCategory, filter: MarketplaceFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'personal') return cat.slug === 'personal-loan' || cat.slug === 'gold-loan';
  if (filter === 'property') return cat.slug === 'home-loan' || cat.slug === 'loan-against-property';
  if (filter === 'mobility') return cat.slug === 'car-loan' || cat.slug === 'two-wheeler-loan';
  return cat.slug === 'business-loan' || cat.slug === 'education-loan';
}

export const HomePage: React.FC<HomePageProps> = ({ navigate, onStartApplication }) => {
  const { categories, articles } = useAuth();
  const prefersReduced = useReducedMotion();
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [selectedArticle, setSelectedArticle] = useState<FinancialArticle | null>(null);
  const [heroVaultIdx, setHeroVaultIdx] = useState(0);
  const [heroQuickAmount, setHeroQuickAmount] = useState(500000);
  const [marketFilter, setMarketFilter] = useState<MarketplaceFilter>('all');

  const activeVault = HERO_VAULT_SLIDES[heroVaultIdx];
  const clampedHeroAmount = Math.min(heroQuickAmount, activeVault.maxAmount);

  const heroQuickEmi = useMemo(() => {
    const monthlyRate = activeVault.rate / 12 / 100;
    const n = activeVault.defaultTenure;
    return Math.round(
      (clampedHeroAmount * monthlyRate * Math.pow(1 + monthlyRate, n)) /
        (Math.pow(1 + monthlyRate, n) - 1),
    );
  }, [activeVault, clampedHeroAmount]);

  const steps = [
    {
      num: '01',
      title: 'Register your account',
      desc: 'Create your verified 1BANK profile using Google Sign-In or email authentication in seconds.',
    },
    {
      num: '02',
      title: 'Check your loan eligibility',
      desc: 'Run a preliminary FOIR-based eligibility estimate with zero impact on your credit bureau record.',
    },
    {
      num: '03',
      title: 'Compare suitable loan options',
      desc: 'Evaluate illustrative interest rates, processing fees, and reducing-balance EMIs side by side.',
    },
    {
      num: '04',
      title: 'Submit and track your application',
      desc: 'Complete our 5-step digital form, upload demo verification files, and track status milestones.',
    },
  ];

  const activeTestimonial = DEMO_TESTIMONIALS[testimonialIdx];
  const activeCategories = categories.filter((c) => c.isActive);
  const filteredCategories = activeCategories.filter((c) => matchesFilter(c, marketFilter));
  const flagshipCategories = activeCategories.slice(0, 2);
  const secondaryCategories = activeCategories.slice(2);

  return (
    <div className="overflow-x-hidden">
      {/* Architectural Light-Pink 3D Hero Section */}
      <section className="relative bg-gradient-to-br from-[#FFF4F8] via-[#FFF9FB] to-[#FCE4EE] dark:from-[#160711] dark:via-[#210A19] dark:to-[#2D0E23] text-[#2A0D1E] dark:text-white overflow-hidden border-b border-rose-200/80 dark:border-pink-900/60">
        {/* Crisp Architectural Line Grid + Soft Studio Lighting */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-pink-arch-grid pointer-events-none [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_85%)]"
        />
        <motion.div
          animate={prefersReduced ? undefined : { x: [0, 24, 0], y: [0, -16, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full pointer-events-none opacity-60 dark:opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, #F9A8D4 0%, transparent 70%)' }}
        />
        <motion.div
          animate={prefersReduced ? undefined : { x: [0, -24, 0], y: [0, 18, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-32 right-0 w-[440px] h-[440px] rounded-full pointer-events-none opacity-45 dark:opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #99F6E4 0%, transparent 70%)' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 lg:pt-16 lg:pb-14 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Proposition & Primary Action */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-6"
            >
              <div className="text-xs font-semibold tracking-wide text-[#BE185D] dark:text-[#F472B6]">
                Banking Made Smarter · Borrowing Made Simpler
              </div>

              <h1
                className="font-display font-extrabold tracking-tight text-[#2A0D1E] dark:text-white text-balance leading-[1.06]"
                style={{ fontSize: 'clamp(2.4rem, 4.1vw, 3.75rem)' }}
              >
                Your Dreams Deserve{' '}
                <span className="bg-gradient-to-r from-[#EC4899] via-[#BE185D] to-[#0D9488] bg-clip-text text-transparent">
                  Smarter Financing.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#643B52] dark:text-pink-100/80 leading-relaxed max-w-xl">
                Compare transparent reducing-balance EMIs, run instant FOIR eligibility checks, and
                track every loan milestone securely from one refined workspace.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#loan-discovery"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl btn-3d-pink text-white text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  Explore Loans
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#eligibility-checker"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/95 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 border border-rose-200 dark:border-white/15 text-[#2A0D1E] dark:text-white text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0"
                >
                  Check Eligibility
                </a>
              </div>

              <div className="pt-4 border-t border-rose-200/80 dark:border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#643B52] dark:text-pink-200/75">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
                  Zero credit bureau impact
                </span>
                <span aria-hidden="true">·</span>
                <span>Full reducing-balance amortization</span>
              </div>
            </motion.div>

            {/* Right: Uncluttered 3D Showcase Frame + Integrated Interactive Rate Dock */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <Parallax3DStage intensity={6} className="relative">
                {/* Back 3D Architectural Layer */}
                <div
                  aria-hidden="true"
                  style={{ transform: 'translateZ(-22px) rotate(-1.6deg) scale(0.985)' }}
                  className="hidden sm:block absolute inset-2 rounded-3xl border border-rose-300/60 dark:border-pink-700/40 bg-gradient-to-br from-[#FBCFE8]/65 to-[#FCE7F3]/50 dark:from-pink-950/50 dark:to-[#210B1A]/60 pointer-events-none"
                />

                {/* Primary Unified 3D Showcase Surface */}
                <div
                  style={{ transform: 'translateZ(16px)' }}
                  className="relative rounded-3xl overflow-hidden border border-rose-200/95 dark:border-pink-400/25 card-3d-layered bg-white dark:bg-[#210B1A]"
                >
                  {/* Clean Artwork Frame — Zero Obstructing Corner Overlays */}
                  <div className="relative overflow-hidden bg-rose-50 dark:bg-[#160711]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeVault.slug}
                        initial={{ opacity: 0, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.99 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="relative"
                      >
                        <ResilientImage
                          src={activeVault.image}
                          alt={activeVault.alt}
                          fallbackSlug={activeVault.slug}
                          fallbackTitle={activeVault.headline}
                          className="w-full aspect-[16/9] object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#2A0D1E]/75 via-[#2A0D1E]/25 to-transparent pointer-events-none" />
                        <div className="absolute inset-x-0 bottom-0 px-5 py-3.5 flex items-end justify-between gap-4 text-white">
                          <div>
                            <div className="font-display text-base sm:text-lg font-bold leading-tight">
                              {activeVault.headline}
                            </div>
                            <div className="text-xs text-rose-100/90 mt-0.5">
                              {activeVault.highlight}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[11px] text-rose-100/85">Illustrative Start</div>
                            <div className="font-mono-num text-base sm:text-lg font-bold text-[#99F6E4]">
                              {activeVault.rate}% p.a.
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Sleek Frosted Interactive Rate & EMI Dock */}
                  <div className="p-5 sm:p-6 bg-white/95 dark:bg-[#210B1A] border-t border-rose-100 dark:border-pink-900/60 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div
                        role="tablist"
                        aria-label="Select loan showcase card"
                        className="inline-flex items-center bg-[#FFF5F8] dark:bg-[#160711] border border-rose-200/80 dark:border-pink-900 rounded-xl p-1"
                      >
                        {HERO_VAULT_SLIDES.map((slide, idx) => (
                          <button
                            key={slide.slug}
                            type="button"
                            role="tab"
                            aria-selected={heroVaultIdx === idx}
                            onClick={() => setHeroVaultIdx(idx)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                              heroVaultIdx === idx
                                ? 'bg-gradient-to-r from-[#F472B6] to-[#BE185D] text-white shadow-sm'
                                : 'text-[#643B52] dark:text-pink-200/80 hover:text-[#BE185D]'
                            }`}
                          >
                            {slide.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-baseline gap-2.5 sm:text-right">
                        <span className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                          Est. EMI ({activeVault.defaultTenure} mo)
                        </span>
                        <span className="font-mono-num text-xl font-bold text-[#2A0D1E] dark:text-white">
                          ₹{heroQuickEmi.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#643B52] dark:text-pink-100/80 font-medium">
                            Loan Amount
                          </span>
                          <span className="font-mono-num font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                            {formatCompactINR(clampedHeroAmount)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={100000}
                          max={activeVault.maxAmount}
                          step={100000}
                          value={clampedHeroAmount}
                          onChange={(e) => setHeroQuickAmount(Number(e.target.value))}
                          aria-label="Preview loan amount"
                          className="w-full onebank-slider bg-rose-200/80 dark:bg-pink-900/60"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => navigate(`/loans/${activeVault.slug}`)}
                          className="px-4 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-xs font-semibold text-[#2A0D1E] dark:text-white hover:border-[#EC4899] transition-colors whitespace-nowrap shrink-0"
                        >
                          Inspect Offer
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onStartApplication(
                              activeVault.slug,
                              clampedHeroAmount,
                              activeVault.defaultTenure,
                            )
                          }
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold whitespace-nowrap shrink-0"
                        >
                          Apply Now
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </Parallax3DStage>
            </motion.div>
          </div>

          {/* Full-Width 4-Column Institutional Benchmark Strip */}
          <div className="glass-specular rounded-2xl border border-rose-200/85 dark:border-pink-800/60 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-rose-200/80 dark:divide-pink-900/60">
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#2A0D1E] dark:text-white font-mono-num">
                <AnimatedNumber value={activeCategories.length || 8} />
              </div>
              <div className="text-xs font-medium text-[#643B52] dark:text-pink-200/75 mt-1">
                Curated Loan Verticals
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#BE185D] dark:text-[#F472B6] font-mono-num">
                8.35% p.a.
              </div>
              <div className="text-xs font-medium text-[#643B52] dark:text-pink-200/75 mt-1">
                Illustrative Housing Start Rate
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#0D9488] dark:text-[#2DD4BF] font-mono-num">
                3-Step
              </div>
              <div className="text-xs font-medium text-[#643B52] dark:text-pink-200/75 mt-1">
                FOIR Eligibility Assessment
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="font-display text-2xl sm:text-3xl font-bold text-[#2A0D1E] dark:text-white font-mono-num">
                100%
              </div>
              <div className="text-xs font-medium text-[#643B52] dark:text-pink-200/75 mt-1">
                Digital Application Tracking
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Loan Discovery — Interactive Filter + Asymmetric 3D Bento Layout */}
      <section id="loan-discovery" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
        <RevealSection className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              Quick Loan Discovery
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2A0D1E] dark:text-white tracking-tight text-balance">
              Explore Loan Categories Tailored to Every Goal
            </h2>
            <p className="text-xs sm:text-sm text-[#7D4E68] dark:text-pink-200/70">
              Rates and limits shown are illustrative marketplace benchmarks until verified by a
              lending partner.
            </p>
          </div>

          {/* Interactive Marketplace Filter Control */}
          <div
            role="tablist"
            aria-label="Filter loan categories"
            className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-white dark:bg-[#210B1A] border border-rose-200/90 dark:border-pink-900/70 shadow-sm"
          >
            {MARKETPLACE_FILTERS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={marketFilter === tab.id}
                onClick={() => setMarketFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  marketFilter === tab.id
                    ? 'btn-3d-pink text-white'
                    : 'text-[#643B52] dark:text-pink-200/80 hover:text-[#BE185D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </RevealSection>

        {marketFilter === 'all' ? (
          <>
            {/* Flagship 3D Wide Bento Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {flagshipCategories.map((cat, idx) => (
                <StaggerItem key={cat.slug} index={idx}>
                  <Tilt3DCard
                    maxTilt={5}
                    onClick={() => navigate(`/loans/${cat.slug}`)}
                    className={`group cursor-pointer rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-6 border card-3d-layered h-full ${
                      idx === 0
                        ? 'bg-gradient-to-br from-[#BE185D] via-[#DB2777] to-[#9D174D] text-white border-rose-300/40'
                        : 'bg-gradient-to-br from-white via-[#FFF7FA] to-[#FCE7F3] dark:from-[#210B1A] dark:via-[#290E21] dark:to-[#3A122E] border-rose-200 dark:border-pink-800/80'
                    }`}
                  >
                    <div className="space-y-3 flex-1">
                      <div
                        className={`text-xs font-semibold ${
                          idx === 0 ? 'text-rose-100' : 'text-[#BE185D] dark:text-[#F472B6]'
                        }`}
                      >
                        Featured Category · {cat.tenureMinMonths}–{cat.tenureMaxMonths} mo
                      </div>
                      <h3
                        className={`font-display text-2xl font-bold ${
                          idx === 0 ? 'text-white' : 'text-[#2A0D1E] dark:text-white'
                        }`}
                      >
                        {cat.name}
                      </h3>
                      <p
                        className={`text-sm leading-relaxed ${
                          idx === 0 ? 'text-rose-50/95' : 'text-[#643B52] dark:text-pink-100/80'
                        }`}
                      >
                        {cat.shortDesc}
                      </p>
                      <div className="flex flex-wrap items-center gap-6 pt-2 text-xs">
                        <div>
                          <span className={idx === 0 ? 'text-rose-100 block' : 'text-[#7D4E68] block'}>
                            Indicative Rate
                          </span>
                          <span
                            className={`font-mono-num text-sm font-bold ${
                              idx === 0 ? 'text-[#99F6E4]' : 'text-[#0D9488] dark:text-[#2DD4BF]'
                            }`}
                          >
                            {cat.indicativeRateMin}% – {cat.indicativeRateMax}%
                          </span>
                        </div>
                        <div>
                          <span className={idx === 0 ? 'text-rose-100 block' : 'text-[#7D4E68] block'}>
                            Loan Range
                          </span>
                          <span
                            className={`font-mono-num text-sm font-bold ${
                              idx === 0 ? 'text-white' : 'text-[#2A0D1E] dark:text-white'
                            }`}
                          >
                            {formatCompactINR(cat.amountMin)} – {formatCompactINR(cat.amountMax)}
                          </span>
                        </div>
                      </div>
                      <div className="pt-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            idx === 0 ? 'text-white' : 'text-[#BE185D] dark:text-[#F472B6]'
                          }`}
                        >
                          View Details
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </div>
                    <div
                      style={{ transform: 'translateZ(26px)' }}
                      className="w-full sm:w-48 h-40 rounded-2xl overflow-hidden shrink-0 border border-white/30 shadow-xl transition-transform duration-300 group-hover:scale-[1.03]"
                    >
                      <ResilientImage
                        src={LOAN_CATEGORY_IMAGE_MAP[cat.slug] || GENERATED_MEDIA.personalLoan}
                        alt={cat.name}
                        fallbackSlug={cat.slug}
                        fallbackTitle={cat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Tilt3DCard>
                </StaggerItem>
              ))}
            </div>

            {/* Secondary Asymmetric 6-Column Editorial Bento */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
              {secondaryCategories.map((cat, idx) => {
                const isWidePair = idx === 3 || idx === 4;
                const isFullSpotlight = idx === 5;
                const colSpanClass = isFullSpotlight
                  ? 'md:col-span-2 lg:col-span-6'
                  : isWidePair
                  ? 'md:col-span-1 lg:col-span-3'
                  : 'md:col-span-1 lg:col-span-2';

                if (isWidePair || isFullSpotlight) {
                  return (
                    <StaggerItem key={cat.slug} index={idx} className={colSpanClass}>
                      <Tilt3DCard
                        maxTilt={4}
                        onClick={() => navigate(`/loans/${cat.slug}`)}
                        className="group cursor-pointer bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 hover:border-[#EC4899] rounded-3xl overflow-hidden flex flex-col sm:flex-row items-stretch card-3d h-full"
                      >
                        <div
                          className={`${
                            isFullSpotlight ? 'sm:w-80 lg:w-96' : 'sm:w-44 lg:w-48'
                          } shrink-0 overflow-hidden bg-rose-50 dark:bg-[#160711] relative`}
                        >
                          <ResilientImage
                            src={LOAN_CATEGORY_IMAGE_MAP[cat.slug] || GENERATED_MEDIA.propertyLoan}
                            alt={`${cat.name} visual`}
                            fallbackSlug={cat.slug}
                            fallbackTitle={cat.name}
                            className="w-full h-48 sm:h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1 p-6 flex flex-col justify-between gap-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1.5">
                              <div className="text-xs font-medium text-[#7D4E68] dark:text-pink-200/70">
                                {cat.tenureMinMonths}–{cat.tenureMaxMonths} mo ·{' '}
                                {formatCompactINR(cat.amountMin)} – {formatCompactINR(cat.amountMax)}
                              </div>
                              <h3 className="font-display text-xl font-bold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D] transition-colors">
                                {cat.name}
                              </h3>
                              <p className="text-sm text-[#643B52] dark:text-pink-100/75 leading-relaxed max-w-2xl">
                                {cat.shortDesc}
                              </p>
                            </div>
                            <div className="w-12 h-11 rounded-xl bg-rose-50 dark:bg-[#160711] border border-rose-100 dark:border-pink-900 flex items-center justify-center shrink-0">
                              <LoanCategoryIllustration slug={cat.slug} className="w-10 h-8" />
                            </div>
                          </div>

                          <div className="pt-3 border-t border-rose-100 dark:border-pink-900/60 flex flex-wrap items-center justify-between gap-3">
                            <div className="text-xs">
                              <span className="text-[#7D4E68] dark:text-pink-200/70 mr-2">
                                Indicative Rate
                              </span>
                              <span className="font-mono-num font-bold text-[#BE185D] dark:text-[#F472B6]">
                                {cat.indicativeRateMin}% – {cat.indicativeRateMax}% p.a.
                              </span>
                            </div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                              View Details
                              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                            </span>
                          </div>
                        </div>
                      </Tilt3DCard>
                    </StaggerItem>
                  );
                }

                return (
                  <StaggerItem key={cat.slug} index={idx} className={colSpanClass}>
                    <Tilt3DCard
                      maxTilt={6}
                      onClick={() => navigate(`/loans/${cat.slug}`)}
                      className="group cursor-pointer bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 hover:border-[#EC4899] rounded-2xl overflow-hidden flex flex-col justify-between card-3d h-full"
                    >
                      <div>
                        <div className="aspect-[16/10] w-full overflow-hidden bg-rose-50 dark:bg-[#160711] relative">
                          <ResilientImage
                            src={LOAN_CATEGORY_IMAGE_MAP[cat.slug] || GENERATED_MEDIA.growthBlog}
                            alt={`${cat.name} 3D visual`}
                            fallbackSlug={cat.slug}
                            fallbackTitle={cat.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#2A0D1E]/30 via-transparent to-transparent pointer-events-none" />
                        </div>

                        <div className="p-5 flex items-start justify-between gap-3">
                          <div className="space-y-1.5">
                            <h3 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D] transition-colors">
                              {cat.name}
                            </h3>
                            <p className="text-sm text-[#643B52] dark:text-pink-100/75 leading-relaxed line-clamp-2">
                              {cat.shortDesc}
                            </p>
                          </div>
                          <div className="w-12 h-11 rounded-xl bg-rose-50 dark:bg-[#160711] border border-rose-100 dark:border-pink-900 flex items-center justify-center shrink-0">
                            <LoanCategoryIllustration slug={cat.slug} className="w-10 h-8" />
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-3 border-t border-rose-100 dark:border-pink-900/60 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#7D4E68] dark:text-pink-200/70">Indicative Rate</span>
                          <span className="font-mono-num font-semibold text-[#BE185D] dark:text-[#F472B6]">
                            {cat.indicativeRateMin}% – {cat.indicativeRateMax}%
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#7D4E68] dark:text-pink-200/70">Amount Range</span>
                          <span className="font-mono-num font-semibold text-[#2A0D1E] dark:text-white">
                            {formatCompactINR(cat.amountMin)} – {formatCompactINR(cat.amountMax)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/loans/${cat.slug}`);
                          }}
                          className="w-full mt-2 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] group-hover:bg-gradient-to-r group-hover:from-[#F472B6] group-hover:to-[#BE185D] text-[#2A0D1E] dark:text-white group-hover:text-white text-xs font-semibold transition-all"
                        >
                          View Details
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </Tilt3DCard>
                  </StaggerItem>
                );
              })}
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCategories.map((cat, idx) => (
              <StaggerItem key={cat.slug} index={idx}>
                <Tilt3DCard
                  maxTilt={5}
                  onClick={() => navigate(`/loans/${cat.slug}`)}
                  className="group cursor-pointer bg-white dark:bg-[#210B1A] border border-rose-200/85 dark:border-pink-900/70 hover:border-[#EC4899] rounded-3xl overflow-hidden flex flex-col sm:flex-row items-stretch card-3d h-full"
                >
                  <div className="sm:w-52 shrink-0 overflow-hidden bg-rose-50 dark:bg-[#160711]">
                    <ResilientImage
                      src={LOAN_CATEGORY_IMAGE_MAP[cat.slug] || GENERATED_MEDIA.personalLoan}
                      alt={cat.name}
                      fallbackSlug={cat.slug}
                      fallbackTitle={cat.name}
                      className="w-full h-48 sm:h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                        {cat.tenureMinMonths}–{cat.tenureMaxMonths} months
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D] transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-sm text-[#643B52] dark:text-pink-100/75 leading-relaxed">
                        {cat.shortDesc}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-rose-100 dark:border-pink-900/60 flex items-center justify-between gap-3">
                      <div className="font-mono-num text-xs font-bold text-[#BE185D] dark:text-[#F472B6]">
                        {cat.indicativeRateMin}% – {cat.indicativeRateMax}% p.a.
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D]">
                        View Details <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Tilt3DCard>
              </StaggerItem>
            ))}
          </div>
        )}
      </section>

      {/* Architectural 3D Experience Lounge & About 1BANK */}
      <section className="relative bg-gradient-to-br from-[#FFE8F0] via-[#FFF6F9] to-[#FCE2EC] dark:from-[#1C0816] dark:via-[#260D1E] dark:to-[#180713] text-[#2A0D1E] dark:text-white py-16 lg:py-24 overflow-hidden border-y border-rose-200/80 dark:border-pink-900/60">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-pink-arch-grid opacity-60 pointer-events-none"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Full-Height Architectural Lounge Visual */}
            <div className="lg:col-span-6">
              <Parallax3DStage intensity={5} className="h-full">
                <div className="relative h-full min-h-[300px] rounded-3xl overflow-hidden border border-rose-200 dark:border-pink-800/70 card-3d-layered bg-white dark:bg-[#210B1A]">
                  <ResilientImage
                    src={GENERATED_MEDIA.experienceLounge}
                    alt="1BANK sunlit blush-travertine and fluted rose-glass modern banking lounge"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2A0D1E]/70 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-center justify-between gap-4 text-white">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-11 rounded-xl overflow-hidden border border-white/30 shrink-0 hidden sm:block">
                        <ResilientImage
                          src={GENERATED_MEDIA.aboutArchitecture}
                          alt="1BANK architectural atrium"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-rose-200">
                          1BANK Digital Architecture
                        </div>
                        <div className="text-sm font-bold text-white">
                          Transparent Math · Protected Borrower Identity
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Parallax3DStage>
            </div>

            {/* Right Story, Commitments & Direct About Navigation */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6 py-1">
              <div className="space-y-4">
                <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                  About 1BANK · Why Borrowers Choose Us
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                  Built for Clarity, Speed, and Borrower Trust
                </h2>
                <p className="text-sm sm:text-base text-[#643B52] dark:text-pink-100/80 leading-relaxed">
                  Every 1BANK workflow pairs transparent reducing-balance math with strict
                  role-isolated privacy so you can inspect interest outgo, processing fees, and
                  eligibility before ever submitting an application.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-y border-rose-200/80 dark:border-pink-900/60">
                <div>
                  <div className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
                    True APR Visibility
                  </div>
                  <p className="text-xs text-[#643B52] dark:text-pink-200/75 mt-1 leading-relaxed">
                    Side-by-side comparison across processing fees, foreclosure terms, and total
                    repayment cost.
                  </p>
                </div>
                <div>
                  <div className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
                    Role-Isolated Security
                  </div>
                  <p className="text-xs text-[#643B52] dark:text-pink-200/75 mt-1 leading-relaxed">
                    Customer records, verification uploads, and admin audit logs stay strictly
                    access-controlled.
                  </p>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl btn-3d-pink text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Read Our Story — About 1BANK
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </RevealSection>

          {/* Clean 4-Column Numbered Editorial Capabilities Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                num: '01.',
                variant: 'compare' as const,
                title: 'Smart Loan Comparison',
                desc: 'Compare illustrative APRs, processing fees, and monthly instalments side by side.',
              },
              {
                num: '02.',
                variant: 'rates' as const,
                title: 'Financial Intelligence',
                desc: 'Inspect full reducing-balance amortization and FOIR ratios upfront.',
              },
              {
                num: '03.',
                variant: 'fast' as const,
                title: 'Fast Digital Processing',
                desc: 'Save multi-step drafts anytime and track verification milestones live.',
              },
              {
                num: '04.',
                variant: 'security' as const,
                title: 'Bank-Grade Security',
                desc: 'Protected database rules safeguard customer files and application records.',
              },
            ].map((item, idx) => (
              <StaggerItem key={item.title} index={idx}>
                <Tilt3DCard
                  maxTilt={5}
                  className="group bg-white/95 dark:bg-[#210B1A]/90 border border-rose-200/90 dark:border-pink-800/70 hover:border-[#EC4899] rounded-2xl p-5 space-y-3 card-3d h-full"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs font-bold text-[#BE185D] dark:text-[#F472B6]">
                      {item.num}
                    </span>
                    <div className="p-1.5 rounded-xl bg-[#FFF7FA] dark:bg-[#160711] border border-rose-200/70 dark:border-pink-900">
                      <WhyChooseIllustration variant={item.variant} />
                    </div>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#2A0D1E] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#643B52] dark:text-pink-100/75 leading-relaxed">
                    {item.desc}
                  </p>
                </Tilt3DCard>
              </StaggerItem>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility Checker Section */}
      <section id="eligibility-checker" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
        <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              Guided Borrowing Estimate
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2A0D1E] dark:text-white tracking-tight text-balance">
              Discover What You May Qualify For.
            </h2>
            <p className="text-sm text-[#643B52] dark:text-pink-100/80">
              Complete our 3-step guided assessment using transparent FOIR business rules.
              Signed-in customers automatically save checks to their dashboard.
            </p>
          </div>
          <a
            href="#emi-planner"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BE185D] dark:text-[#F472B6] hover:underline whitespace-nowrap shrink-0"
          >
            Jump to EMI Planner
            <ArrowRight className="w-4 h-4" />
          </a>
        </RevealSection>

        <EligibilityCheckerWidget
          onProceedApply={(loanType, amount, tenure) =>
            onStartApplication(loanType, amount, tenure)
          }
        />
      </section>

      {/* EMI Calculator Preview */}
      <section
        id="emi-planner"
        className="bg-gradient-to-b from-[#FFEBF2] to-[#FFF4F8] dark:from-[#1D0917] dark:to-[#160711] border-y border-rose-200/80 dark:border-pink-900/60 py-16 lg:py-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                Reducing-Balance Planner
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2A0D1E] dark:text-white tracking-tight text-balance">
                Calculate Monthly EMIs & Interest Outgo
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/compare')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BE185D] dark:text-[#F472B6] hover:underline whitespace-nowrap shrink-0"
            >
              Compare Sample Lender Offers
              <ArrowRight className="w-4 h-4" />
            </button>
          </RevealSection>

          <EmiCalculatorWidget
            compact
            onApplyClick={(principal, tenure) =>
              onStartApplication('personal-loan', principal, tenure)
            }
          />
        </div>
      </section>

      {/* How 1BANK Works — Connected Visual Journey */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
        <RevealSection className="max-w-2xl mb-12 space-y-2">
          <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
            Four-Step Digital Journey
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2A0D1E] dark:text-white tracking-tight">
            How 1BANK Works
          </h2>
        </RevealSection>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {steps.map((s, idx) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`text-left p-6 rounded-2xl border transition-all card-3d ${
                  activeStep === idx
                    ? 'bg-gradient-to-br from-[#F472B6] via-[#EC4899] to-[#BE185D] text-white border-rose-300 shadow-xl shadow-pink-500/25'
                    : 'bg-white dark:bg-[#210B1A] border-rose-200/80 dark:border-pink-900/70 text-[#2A0D1E] dark:text-white hover:border-[#EC4899]'
                }`}
              >
                <div
                  className={`font-mono-num text-xs font-bold mb-2 ${
                    activeStep === idx ? 'text-rose-100' : 'text-[#BE185D] dark:text-[#F472B6]'
                  }`}
                >
                  Step {s.num}
                </div>
                <h3 className="font-display text-lg font-bold mb-2">{s.title}</h3>
                <p
                  className={`text-sm leading-relaxed ${
                    activeStep === idx ? 'text-white/95' : 'text-[#643B52] dark:text-pink-100/75'
                  }`}
                >
                  {s.desc}
                </p>
              </button>
            ))}
          </div>

          <Tilt3DCard
            maxTilt={6}
            className="lg:col-span-4 bg-gradient-to-br from-[#FCE7F3] via-[#FFF7FA] to-[#FBCFE8] dark:from-[#210B1A] dark:to-[#160711] text-[#2A0D1E] dark:text-white rounded-3xl p-6 border border-rose-200 dark:border-pink-800/80 flex flex-col items-center justify-between text-center card-3d-layered h-full"
          >
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              Step {steps[activeStep].num} Visual Guide
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                style={{ transform: 'translateZ(26px)' }}
                className="py-4"
              >
                <HowItWorksIllustration stepIndex={activeStep} />
              </motion.div>
            </AnimatePresence>
            <div className="space-y-1">
              <div className="font-display text-base font-bold">{steps[activeStep].title}</div>
              <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                Click any step card to preview the workflow stage
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* Customer Testimonials & Editorial Photo Pairing (Clearly Labelled Demo Stories) */}
      <section className="bg-gradient-to-b from-[#FFEBF2] to-[#FFF4F8] dark:from-[#1D0917] dark:to-[#160711] border-y border-rose-200/80 dark:border-pink-900/60 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5">
              <Tilt3DCard
                maxTilt={5}
                className="rounded-3xl overflow-hidden border border-rose-200 dark:border-pink-800/70 card-3d-layered h-full bg-white dark:bg-[#210B1A]"
              >
                <ResilientImage
                  src={GENERATED_MEDIA.borrowerStory}
                  alt="Professionals reviewing home and business loan schedules together in sunlit interior"
                  className="w-full h-full min-h-[260px] object-cover"
                />
              </Tilt3DCard>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                    Illustrative Demo Testimonials
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2A0D1E] dark:text-white mt-1">
                    How Borrowers Plan With 1BANK
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() =>
                      setTestimonialIdx(
                        (i) => (i - 1 + DEMO_TESTIMONIALS.length) % DEMO_TESTIMONIALS.length,
                      )
                    }
                    className="p-2.5 rounded-xl bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 hover:border-[#EC4899] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() => setTestimonialIdx((i) => (i + 1) % DEMO_TESTIMONIALS.length)}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 hover:border-[#EC4899] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="bg-white dark:bg-[#210B1A] border border-rose-200/90 dark:border-pink-800/70 rounded-3xl p-8 card-3d flex-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs text-[#7D4E68] dark:text-pink-200/70 mb-3">
                      {activeTestimonial.context}
                    </div>
                    <p className="font-display text-xl sm:text-2xl font-semibold text-[#2A0D1E] dark:text-white leading-snug">
                      &ldquo;{activeTestimonial.quote}&rdquo;
                    </p>
                  </div>
                  <div className="mt-6 pt-5 border-t border-rose-100 dark:border-pink-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-[#2A0D1E] dark:text-white">
                        {activeTestimonial.name}
                      </div>
                      <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                        {activeTestimonial.role}
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      {activeTestimonial.outcome}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Featured 1BANK Blogs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 space-y-16">
        <div>
          <RevealSection className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                1BANK Journal & Blogs
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2A0D1E] dark:text-white tracking-tight">
                Smarter Borrowing Blogs & Guides
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/blogs')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BE185D] dark:text-[#F472B6] hover:underline whitespace-nowrap shrink-0"
            >
              Explore All Blogs
              <ArrowRight className="w-4 h-4" />
            </button>
          </RevealSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {articles
              .filter((a) => a.isPublished)
              .slice(0, 3)
              .map((article, idx) => (
                <StaggerItem key={article.id} index={idx}>
                  <Tilt3DCard
                    maxTilt={5}
                    onClick={() => setSelectedArticle(article)}
                    className="cursor-pointer group bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 hover:border-[#EC4899] rounded-2xl overflow-hidden flex flex-col justify-between card-3d h-full"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-rose-50 dark:bg-[#160711]">
                        <ResilientImage
                          src={article.imageUrl || GENERATED_MEDIA.growthBlog}
                          alt={article.title}
                          fallbackTitle={article.category}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-6 space-y-2.5">
                        <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                          {article.category} · {article.readTimeMinutes} min read
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D] transition-colors leading-snug">
                          {article.title}
                        </h3>
                        <p className="text-sm text-[#643B52] dark:text-pink-100/75 line-clamp-2">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>
                    <div className="px-6 pb-5 text-xs font-semibold text-[#BE185D] dark:text-[#F472B6] inline-flex items-center gap-1">
                      Read Blog <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Tilt3DCard>
                </StaggerItem>
              ))}
          </div>
        </div>

        {/* Closing Action Banner */}
        <RevealSection className="rounded-3xl bg-gradient-to-r from-[#BE185D] via-[#DB2777] to-[#9D174D] text-white p-8 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6 card-3d-layered">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold text-rose-100">
              Start With Clarity
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Compare Loan Offers or Begin a Draft Application
            </h2>
            <p className="text-sm text-rose-50/90 leading-relaxed">
              Review illustrative APRs side by side, check your estimated credit capacity, and save
              your progress anytime in your 1BANK portal.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/compare')}
              className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Compare Offers
            </button>
            <button
              type="button"
              onClick={() => onStartApplication('personal-loan', 500000, 36)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#BE185D] hover:bg-rose-50 text-sm font-bold shadow-lg transition-colors whitespace-nowrap shrink-0"
            >
              Start Application
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </RevealSection>
      </section>

      {/* Blog Article Reader Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedArticle(null)}
            className="fixed inset-0 z-50 bg-[#160711]/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 rounded-3xl overflow-hidden shadow-2xl max-h-[88vh] flex flex-col"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 dark:border-pink-900">
                <div className="text-xs font-medium text-[#643B52] dark:text-pink-200/80">
                  {selectedArticle.category} · {selectedArticle.readTimeMinutes} min read ·{' '}
                  {selectedArticle.authorName}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label="Close article"
                  className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-pink-900/40"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-y-auto">
                <div className="aspect-[16/9] w-full overflow-hidden bg-rose-50 dark:bg-[#160711]">
                  <ResilientImage
                    src={selectedArticle.imageUrl || GENERATED_MEDIA.growthBlog}
                    alt={selectedArticle.title}
                    fallbackTitle={selectedArticle.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 space-y-4">
                  <h3 className="font-display text-2xl font-bold text-[#2A0D1E] dark:text-white">
                    {selectedArticle.title}
                  </h3>
                  <p className="text-sm text-[#643B52] dark:text-pink-100/85 leading-relaxed whitespace-pre-line">
                    {selectedArticle.content}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
