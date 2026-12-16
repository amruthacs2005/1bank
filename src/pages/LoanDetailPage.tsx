import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, FileText, HelpCircle, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { formatCompactINR, formatINR, calculateReducingBalanceEmi } from '../utils/finance.ts';
import { EmiCalculatorWidget } from '../components/EmiCalculatorWidget.tsx';
import {
  LOAN_CATEGORY_IMAGE_MAP,
  ResilientImage,
} from '../components/FintechIllustrations.tsx';
import { RevealSection, Tilt3DCard } from '../components/MotionPrimitives.tsx';

interface LoanDetailPageProps {
  slug: string;
  navigate: (path: string) => void;
  onStartApplication: (loanType: string, amount?: number, tenureMonths?: number, productId?: string) => void;
}

export const LoanDetailPage: React.FC<LoanDetailPageProps> = ({
  slug,
  navigate,
  onStartApplication,
}) => {
  const { categories, products } = useAuth();
  const category = categories.find((c) => c.slug === slug) || categories[0];
  const matchingProducts = products.filter(
    (p) => p.categorySlug === category.slug && p.isActive,
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const heroImage = LOAN_CATEGORY_IMAGE_MAP[category.slug];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      {/* Light Pink 3D Category Hero Banner */}
      <div className="bg-gradient-to-br from-[#FFEBF2] via-[#FFF7FA] to-[#FCE0EC] dark:from-[#160711] dark:via-[#210B1A] dark:to-[#321027] text-[#2A0D1E] dark:text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden border border-rose-200 dark:border-pink-800/70 card-3d">
        <div
          className="absolute inset-0 opacity-60 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 82% 20%, rgba(244, 114, 182, 0.25), transparent 52%), radial-gradient(circle at 12% 90%, rgba(20, 184, 166, 0.14), transparent 45%)',
          }}
        />
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              1BANK Loan Product · Illustrative Marketplace Benchmarks
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
              {category.name}
            </h1>
            <p className="text-[#643B52] dark:text-pink-100/80 text-base leading-relaxed max-w-2xl">
              {category.description}
            </p>

            {/* Key Benchmark Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-white/88 dark:bg-white/5 border border-rose-200 dark:border-white/10 rounded-xl p-3 shadow-sm">
                <div className="text-[11px] text-[#7D4E68] dark:text-pink-200/70">Rate Range</div>
                <div className="font-mono-num text-sm font-bold text-[#0D9488] dark:text-[#2DD4BF] mt-0.5">
                  {category.indicativeRateMin}%–{category.indicativeRateMax}%
                </div>
              </div>
              <div className="bg-white/88 dark:bg-white/5 border border-rose-200 dark:border-white/10 rounded-xl p-3 shadow-sm">
                <div className="text-[11px] text-[#7D4E68] dark:text-pink-200/70">Loan Amount</div>
                <div className="font-mono-num text-sm font-bold text-[#2A0D1E] dark:text-white mt-0.5">
                  {formatCompactINR(category.amountMin)}–{formatCompactINR(category.amountMax)}
                </div>
              </div>
              <div className="bg-white/88 dark:bg-white/5 border border-rose-200 dark:border-white/10 rounded-xl p-3 shadow-sm">
                <div className="text-[11px] text-[#7D4E68] dark:text-pink-200/70">Tenure</div>
                <div className="font-mono-num text-sm font-semibold text-[#BE185D] dark:text-[#F472B6] mt-0.5">
                  {category.tenureMinMonths}–{category.tenureMaxMonths} mo
                </div>
              </div>
              <div className="bg-white/88 dark:bg-white/5 border border-rose-200 dark:border-white/10 rounded-xl p-3 shadow-sm">
                <div className="text-[11px] text-[#7D4E68] dark:text-pink-200/70">Proc. Fee</div>
                <div className="text-xs font-medium text-[#2A0D1E] dark:text-pink-100 mt-0.5 truncate">
                  {category.processingFeeDesc}
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  onStartApplication(
                    category.slug,
                    Math.min(500000, category.amountMax),
                    Math.min(36, category.tenureMaxMonths),
                  )
                }
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold"
              >
                Apply Now
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/compare')}
                className="px-6 py-3 rounded-xl bg-white/88 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 border border-rose-200 dark:border-white/15 text-[#2A0D1E] dark:text-white text-sm font-semibold transition-colors"
              >
                Compare Offers
              </button>
            </div>
          </div>

          {/* 3D Tilt Category Hero Visual */}
          <div className="lg:col-span-6">
            <Tilt3DCard
              maxTilt={7}
              className="group rounded-3xl overflow-hidden border border-rose-200 dark:border-pink-700/60 bg-white dark:bg-[#160711] shadow-2xl shadow-pink-500/20"
            >
              <ResilientImage
                src={heroImage}
                alt={`${category.name} 3D visual illustration`}
                fallbackTitle={category.name}
                fallbackSlug={category.slug}
                className="w-full aspect-[4/3] object-cover"
              />
            </Tilt3DCard>
          </div>
        </div>
      </div>

      {/* Benefits, Eligibility & Documents */}
      <RevealSection className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-4 card-3d">
          <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
            Key Product Benefits
          </h2>
          <ul className="space-y-3 text-sm text-[#643B52] dark:text-pink-100/80">
            {category.benefits.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6] shrink-0 mt-0.5" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-4 card-3d">
          <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
            Indicative Eligibility
          </h2>
          <ul className="space-y-3 text-sm text-[#643B52] dark:text-pink-100/80">
            {category.eligibilityCriteria.map((c) => (
              <li key={c} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#EC4899] shrink-0 mt-0.5" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-4 card-3d">
          <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
            Required Documents (Demo Safe)
          </h2>
          <ul className="space-y-3 text-sm text-[#643B52] dark:text-pink-100/80">
            {category.requiredDocuments.map((d) => (
              <li key={d} className="flex items-start gap-2.5">
                <FileText className="w-4 h-4 text-[#EC4899] shrink-0 mt-0.5" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#7D4E68] dark:text-pink-200/70 pt-2 border-t border-rose-100 dark:border-pink-900">
            Do not upload real Aadhaar, PAN, or confidential banking statements in preview mode.
          </p>
        </div>
      </RevealSection>

      {/* Matching Sample Lender Offers */}
      {matchingProducts.length > 0 && (
        <RevealSection className="space-y-4">
          <div>
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              Sample Partner Offers (Illustrative)
            </div>
            <h2 className="font-display text-2xl font-bold text-[#2A0D1E] dark:text-white mt-1">
              Available {category.name} Benchmarks
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {matchingProducts.map((prod) => {
              const sampleEmi = calculateReducingBalanceEmi(
                Math.min(500000, prod.maxAmount),
                prod.interestRateMin,
                Math.min(36, prod.maxTenureMonths),
              );
              return (
                <Tilt3DCard
                  key={prod.id}
                  maxTilt={4}
                  className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 hover:border-[#EC4899] rounded-2xl p-6 flex flex-col justify-between gap-5 card-3d h-full"
                >
                  <div>
                    <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                      {prod.lenderName} · Sample Offer
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white mt-1">
                      {prod.title}
                    </h3>
                    <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-rose-100 dark:border-pink-900 text-xs">
                      <div>
                        <span className="text-[#7D4E68] block">Rate p.a.</span>
                        <span className="font-mono-num font-bold text-sm text-[#BE185D] dark:text-[#F472B6]">
                          {prod.interestRateMin}% – {prod.interestRateMax}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[#7D4E68] block">Proc. Fee</span>
                        <span className="font-mono-num font-bold text-sm text-[#2A0D1E] dark:text-white">
                          {prod.processingFeePct}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[#7D4E68] block">Sample ₹5L EMI</span>
                        <span className="font-mono-num font-bold text-sm text-[#0D9488] dark:text-[#2DD4BF]">
                          {formatINR(sampleEmi.monthlyEmi)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onStartApplication(
                        category.slug,
                        Math.min(500000, prod.maxAmount),
                        Math.min(36, prod.maxTenureMonths),
                        prod.id,
                      )
                    }
                    className="w-full py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
                  >
                    Apply With This Benchmark
                  </button>
                </Tilt3DCard>
              );
            })}
          </div>
        </RevealSection>
      )}

      {/* Loan EMI Calculator */}
      <RevealSection className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#2A0D1E] dark:text-white">
          {category.name} EMI Calculator
        </h2>
        <EmiCalculatorWidget
          defaultLoanType={category.name}
          defaultPrincipal={Math.max(category.amountMin, Math.min(500000, category.amountMax))}
          defaultRate={category.indicativeRateMin}
          defaultTenureMonths={Math.min(36, category.tenureMaxMonths)}
          onApplyClick={(amount, tenure) => onStartApplication(category.slug, amount, tenure)}
        />
      </RevealSection>

      {/* FAQs */}
      <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-3xl p-6 sm:p-8 space-y-4 card-3d">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-[#EC4899]" />
          <h2 className="font-display text-xl font-bold text-[#2A0D1E] dark:text-white">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="divide-y divide-rose-100 dark:divide-pink-900">
          {category.faqs.map((faq, idx) => (
            <div key={faq.q} className="py-3.5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between text-left gap-4 font-semibold text-sm text-[#2A0D1E] dark:text-white"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {openFaq === idx && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="mt-2 text-sm text-[#643B52] dark:text-pink-100/80 leading-relaxed"
                  >
                    {faq.a}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
