import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { calculateReducingBalanceEmi, formatCompactINR, formatINR } from '../utils/finance.ts';
import { LoanCategoryIllustration } from '../components/FintechIllustrations.tsx';
import { StaggerItem, Tilt3DCard } from '../components/MotionPrimitives.tsx';

interface CompareLoansPageProps {
  onStartApplication: (loanType: string, amount: number, tenureMonths: number, productId: string) => void;
}

export const CompareLoansPage: React.FC<CompareLoansPageProps> = ({ onStartApplication }) => {
  const { categories, products } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'rate' | 'fee' | 'maxAmount'>('rate');
  const [desiredAmount, setDesiredAmount] = useState(500000);
  const [desiredTenure, setDesiredTenure] = useState(36);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return products
      .filter((p) => p.isActive && (selectedCategory === 'all' || p.categorySlug === selectedCategory))
      .sort((a, b) => {
        if (sortBy === 'rate') return a.interestRateMin - b.interestRateMin;
        if (sortBy === 'fee') return a.processingFeePct - b.processingFeePct;
        return b.maxAmount - a.maxAmount;
      });
  }, [products, selectedCategory, sortBy]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    );
  };

  const comparedItems = products.filter((p) => compareIds.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-gradient-to-br from-[#FFEBF2] via-[#FFF7FA] to-[#FCE0EC] dark:from-[#160711] dark:to-[#321027] text-[#2A0D1E] dark:text-white rounded-3xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-rose-200 dark:border-pink-800/70 card-3d">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
            Sample Marketplace Offers · Illustrative Comparison
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
            Compare Loan Offers Side by Side
          </h1>
          <p className="text-sm text-[#643B52] dark:text-pink-100/80 leading-relaxed">
            Filter sample lender products by category, adjust your target amount and tenure to see
            dynamic reducing-balance EMIs, and select up to 3 offers for direct comparison. All rates
            are illustrative until verified by a lending partner.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-3 shrink-0 bg-white/88 dark:bg-white/5 border border-rose-200 dark:border-white/10 rounded-2xl p-4 shadow-sm">
          <LoanCategoryIllustration slug={selectedCategory === 'all' ? 'personal-loan' : selectedCategory} className="w-20 h-16" />
          <div className="text-xs">
            <div className="text-[#7D4E68] dark:text-pink-200/70">Active Offers</div>
            <div className="font-mono-num text-xl font-bold text-[#BE185D] dark:text-[#F472B6]">
              {filtered.length}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 card-3d">
        <div>
          <label className="block text-xs font-semibold text-[#7D4E68] mb-1.5">Loan Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#7D4E68] mb-1.5">Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'rate' | 'fee' | 'maxAmount')}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
          >
            <option value="rate">Lowest Indicative Rate</option>
            <option value="fee">Lowest Processing Fee</option>
            <option value="maxAmount">Highest Maximum Limit</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#7D4E68] mb-1.5">
            Target Amount (₹)
          </label>
          <input
            type="number"
            min={20000}
            step={25000}
            value={desiredAmount}
            onChange={(e) => setDesiredAmount(Math.max(20000, Number(e.target.value) || 20000))}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#7D4E68] mb-1.5">
            Tenure (Months)
          </label>
          <select
            value={desiredTenure}
            onChange={(e) => setDesiredTenure(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
          >
            <option value={12}>12 Months</option>
            <option value={24}>24 Months</option>
            <option value={36}>36 Months</option>
            <option value={48}>48 Months</option>
            <option value={60}>60 Months</option>
            <option value={120}>120 Months</option>
          </select>
        </div>
      </div>

      {/* Comparison Matrix */}
      {comparedItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-[#FFEBF2] to-[#FCE0EC] dark:from-[#160711] dark:to-[#210B1A] text-[#2A0D1E] dark:text-white rounded-2xl p-6 overflow-x-auto border border-rose-300 dark:border-pink-800 card-3d"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold">
              Side-by-Side Comparison ({comparedItems.length}/3 Selected)
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-[#BE185D] dark:text-[#F472B6] font-semibold hover:underline"
            >
              Clear Selection
            </button>
          </div>
          <table className="w-full text-left text-sm border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-rose-200 dark:border-white/10 text-xs text-[#7D4E68] dark:text-pink-200/70">
                <th className="py-2 pr-4">Parameter</th>
                {comparedItems.map((p) => (
                  <th key={p.id} className="py-2 px-4 font-semibold text-[#2A0D1E] dark:text-white">
                    {p.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-200/70 dark:divide-white/10 text-xs sm:text-sm">
              <tr>
                <td className="py-3 pr-4 text-[#7D4E68] dark:text-pink-100/80">Sample Lender</td>
                {comparedItems.map((p) => (
                  <td key={p.id} className="py-3 px-4">
                    {p.lenderName}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-[#7D4E68] dark:text-pink-100/80">Indicative Rate</td>
                {comparedItems.map((p) => (
                  <td key={p.id} className="py-3 px-4 font-mono-num text-[#BE185D] dark:text-[#F472B6] font-semibold">
                    {p.interestRateMin}% – {p.interestRateMax}%
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-[#7D4E68] dark:text-pink-100/80">Processing Fee</td>
                {comparedItems.map((p) => (
                  <td key={p.id} className="py-3 px-4 font-mono-num">
                    {p.processingFeePct}%
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-[#7D4E68] dark:text-pink-100/80">Est. EMI ({formatCompactINR(desiredAmount)})</td>
                {comparedItems.map((p) => {
                  const e = calculateReducingBalanceEmi(desiredAmount, p.interestRateMin, desiredTenure);
                  return (
                    <td key={p.id} className="py-3 px-4 font-mono-num font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                      {formatINR(e.monthlyEmi)}/mo
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-3 pr-4 text-[#7D4E68] dark:text-pink-100/80">Min Income / Score</td>
                {comparedItems.map((p) => (
                  <td key={p.id} className="py-3 px-4 font-mono-num">
                    {formatINR(p.minIncome)} · {p.minCreditScore}+
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Offers List */}
      <div className="space-y-4">
        {filtered.map((prod, idx) => {
          const clampedTenure = Math.min(prod.maxTenureMonths, Math.max(prod.minTenureMonths, desiredTenure));
          const emi = calculateReducingBalanceEmi(desiredAmount, prod.interestRateMin, clampedTenure);
          const selected = compareIds.includes(prod.id);

          return (
            <StaggerItem key={prod.id} index={idx}>
              <Tilt3DCard
                maxTilt={2.5}
                className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 hover:border-[#EC4899] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 card-3d"
              >
                <div className="flex items-center gap-4 lg:w-1/3">
                  <div className="w-14 h-12 rounded-xl bg-rose-50 dark:bg-[#160711] border border-rose-100 dark:border-pink-900 flex items-center justify-center shrink-0">
                    <LoanCategoryIllustration slug={prod.categorySlug} className="w-11 h-9" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs text-[#7D4E68] dark:text-pink-200/70 truncate">
                      {prod.lenderName} · Sample Offer
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white truncate">
                      {prod.title}
                    </h3>
                    <div className="text-xs text-[#7D4E68] dark:text-pink-200/70 truncate">
                      {prod.features.join(' · ')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:flex-1 text-xs">
                  <div>
                    <span className="text-[#7D4E68] block">Interest Rate</span>
                    <span className="font-mono-num font-bold text-sm text-[#BE185D] dark:text-[#F472B6]">
                      {prod.interestRateMin}% – {prod.interestRateMax}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[#7D4E68] block">Processing Fee</span>
                    <span className="font-mono-num font-semibold text-sm text-[#2A0D1E] dark:text-white">
                      {prod.processingFeePct}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[#7D4E68] block">Amount Range</span>
                    <span className="font-mono-num font-semibold text-sm text-[#2A0D1E] dark:text-white">
                      {formatCompactINR(prod.minAmount)} – {formatCompactINR(prod.maxAmount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#7D4E68] block">Est. Monthly EMI</span>
                    <span className="font-mono-num font-bold text-sm text-[#0D9488] dark:text-[#2DD4BF]">
                      {formatINR(emi.monthlyEmi)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleCompare(prod.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                      selected
                        ? 'bg-[#EC4899] text-white border-[#EC4899]'
                        : 'border-rose-200 dark:border-pink-800 text-[#2A0D1E] dark:text-pink-100 hover:border-[#EC4899]'
                    }`}
                  >
                    {selected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                    Compare
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onStartApplication(prod.categorySlug, desiredAmount, clampedTenure, prod.id)
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold whitespace-nowrap"
                  >
                    Apply
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Tilt3DCard>
            </StaggerItem>
          );
        })}
      </div>
    </div>
  );
};
