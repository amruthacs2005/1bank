import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { BookmarkCheck, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { calculateReducingBalanceEmi, formatINR } from '../utils/finance.ts';
import { useAuth } from '../context/AuthContext.tsx';
import { saveEmiCalculation } from '../lib/firebase.ts';
import { AnimatedNumber } from './MotionPrimitives.tsx';

interface EmiCalculatorWidgetProps {
  defaultLoanType?: string;
  defaultPrincipal?: number;
  defaultRate?: number;
  defaultTenureMonths?: number;
  compact?: boolean;
  onApplyClick?: (principal: number, tenureMonths: number) => void;
}

export const EmiCalculatorWidget: React.FC<EmiCalculatorWidgetProps> = ({
  defaultLoanType = 'Personal Loan',
  defaultPrincipal = 500000,
  defaultRate = 10.75,
  defaultTenureMonths = 36,
  compact = false,
  onApplyClick,
}) => {
  const { user } = useAuth();
  const [principal, setPrincipal] = useState(defaultPrincipal);
  const [rate, setRate] = useState(defaultRate);
  const [tenureMonths, setTenureMonths] = useState(defaultTenureMonths);
  const [showSchedule, setShowSchedule] = useState(!compact);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const result = useMemo(
    () => calculateReducingBalanceEmi(principal, rate, tenureMonths),
    [principal, rate, tenureMonths],
  );

  const chartData = [
    { name: 'Principal Amount', value: result.principal },
    { name: 'Total Interest', value: result.totalInterest },
  ];

  const principalSharePct =
    result.totalPayment > 0 ? Math.round((result.principal / result.totalPayment) * 100) : 100;

  const COLORS = ['#EC4899', '#14B8A6'];

  const sliderBackground = (value: number, min: number, max: number) => {
    const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
    return {
      background: `linear-gradient(to right, #EC4899 0%, #14B8A6 ${pct}%, rgba(244, 114, 182, 0.25) ${pct}%)`,
    };
  };

  const handleSave = async () => {
    if (!user || !user.emailVerified) {
      setSavedMsg('Sign in with a verified account to save calculations.');
      return;
    }
    setSaving(true);
    setSavedMsg('');
    try {
      await saveEmiCalculation(user.uid, {
        loanType: defaultLoanType,
        principal: result.principal,
        annualRate: result.annualRate,
        tenureMonths: result.tenureMonths,
        monthlyEmi: result.monthlyEmi,
        totalInterest: result.totalInterest,
        totalPayment: result.totalPayment,
      });
      setSavedMsg('Calculation saved to your dashboard.');
    } catch {
      setSavedMsg('Could not save calculation right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#210B1A] border border-rose-200/90 dark:border-pink-900/70 rounded-3xl p-6 sm:p-8 card-3d">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-4 mb-2.5">
              <label className="text-sm font-semibold text-[#2A0D1E] dark:text-white">
                Loan Amount
              </label>
              <div className="flex items-center gap-1.5 bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 focus-within:border-[#EC4899] rounded-xl px-3 py-1.5 transition-colors">
                <span className="text-xs text-[#7D4E68]">₹</span>
                <input
                  type="number"
                  min={10000}
                  max={50000000}
                  step={10000}
                  value={principal}
                  onChange={(e) => setPrincipal(Math.max(10000, Number(e.target.value) || 0))}
                  className="w-28 bg-transparent text-right font-mono-num text-sm font-semibold text-[#2A0D1E] dark:text-white focus:outline-none"
                />
              </div>
            </div>
            <input
              type="range"
              min={25000}
              max={10000000}
              step={25000}
              value={Math.min(10000000, principal)}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              style={sliderBackground(Math.min(10000000, principal), 25000, 10000000)}
              className="w-full onebank-slider"
            />
            <div className="flex justify-between text-xs text-[#7D4E68] dark:text-pink-200/70 mt-1.5 tabular-nums">
              <span>₹25,000</span>
              <span>₹1 Crore</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-4 mb-2.5">
              <label className="text-sm font-semibold text-[#2A0D1E] dark:text-white">
                Interest Rate (p.a.)
              </label>
              <div className="flex items-center gap-1.5 bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 focus-within:border-[#EC4899] rounded-xl px-3 py-1.5 transition-colors">
                <input
                  type="number"
                  min={1}
                  max={36}
                  step={0.1}
                  value={rate}
                  onChange={(e) => setRate(Math.min(36, Math.max(0.5, Number(e.target.value) || 0)))}
                  className="w-16 bg-transparent text-right font-mono-num text-sm font-semibold text-[#2A0D1E] dark:text-white focus:outline-none"
                />
                <span className="text-xs text-[#7D4E68]">%</span>
              </div>
            </div>
            <input
              type="range"
              min={6}
              max={24}
              step={0.1}
              value={Math.min(24, Math.max(6, rate))}
              onChange={(e) => setRate(Number(e.target.value))}
              style={sliderBackground(Math.min(24, Math.max(6, rate)), 6, 24)}
              className="w-full onebank-slider"
            />
            <div className="flex justify-between text-xs text-[#7D4E68] dark:text-pink-200/70 mt-1.5 tabular-nums">
              <span>6.0%</span>
              <span>24.0%</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-4 mb-2.5">
              <label className="text-sm font-semibold text-[#2A0D1E] dark:text-white">
                Tenure (Months)
              </label>
              <div className="flex items-center gap-1.5 bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 focus-within:border-[#EC4899] rounded-xl px-3 py-1.5 transition-colors">
                <input
                  type="number"
                  min={3}
                  max={360}
                  step={1}
                  value={tenureMonths}
                  onChange={(e) =>
                    setTenureMonths(Math.min(360, Math.max(3, Number(e.target.value) || 3)))
                  }
                  className="w-16 bg-transparent text-right font-mono-num text-sm font-semibold text-[#2A0D1E] dark:text-white focus:outline-none"
                />
                <span className="text-xs text-[#7D4E68]">mo</span>
              </div>
            </div>
            <input
              type="range"
              min={6}
              max={360}
              step={6}
              value={tenureMonths}
              onChange={(e) => setTenureMonths(Number(e.target.value))}
              style={sliderBackground(tenureMonths, 6, 360)}
              className="w-full onebank-slider"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 mt-2">
              <div className="flex items-center gap-1.5">
                {[12, 36, 60, 120, 240].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setTenureMonths(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold transition-colors ${
                      tenureMonths === m
                        ? 'bg-[#EC4899] text-white'
                        : 'bg-[#FFF7FA] dark:bg-[#2D1125] text-[#643B52] dark:text-pink-100/80 hover:text-[#BE185D]'
                    }`}
                  >
                    {m >= 12 ? `${m / 12}Y` : `${m}M`}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#7D4E68] dark:text-pink-200/70 tabular-nums">
                {(tenureMonths / 12).toFixed(1)} Years
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {onApplyClick && (
              <button
                type="button"
                onClick={() => onApplyClick(principal, tenureMonths)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Apply With This Plan
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-pink-800 text-sm font-semibold text-[#2A0D1E] dark:text-white hover:bg-rose-50 dark:hover:bg-[#2D1125] transition-colors whitespace-nowrap shrink-0"
            >
              <BookmarkCheck className="w-4 h-4 text-[#0D9488] dark:text-[#2DD4BF]" />
              {saving ? 'Saving...' : 'Save Calculation'}
            </button>
          </div>
          {savedMsg && (
            <p className="text-xs font-medium text-[#BE185D] dark:text-[#F472B6]">{savedMsg}</p>
          )}
        </div>

        {/* Light-Pink Frosted Summary & Donut Chart */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#FFEBF2] via-[#FFF7FA] to-[#FCE0EC] dark:from-[#160711] dark:to-[#2D1125] text-[#2A0D1E] dark:text-white rounded-2xl p-6 border border-rose-200 dark:border-pink-800/70 relative overflow-hidden">
          <div
            className="absolute -top-20 -right-20 w-56 h-56 rounded-full pointer-events-none opacity-55 dark:opacity-25 blur-2xl"
            style={{ background: 'radial-gradient(circle, #F9A8D4 0%, transparent 70%)' }}
          />
          <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
            <div className="space-y-4">
              <div>
                <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                  Estimated Monthly EMI
                </div>
                <div className="font-display font-extrabold text-3xl text-[#2A0D1E] dark:text-white font-mono-num mt-1">
                  <AnimatedNumber value={result.monthlyEmi} formatter={(v) => formatINR(Math.round(v))} />
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-rose-200/80 dark:border-white/10 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#643B52] dark:text-pink-100/80 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#EC4899]" />
                    Principal
                  </span>
                  <AnimatedNumber
                    value={result.principal}
                    formatter={(v) => formatINR(Math.round(v))}
                    className="font-mono-num font-semibold text-[#2A0D1E] dark:text-white"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#643B52] dark:text-pink-100/80 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#14B8A6]" />
                    Total Interest
                  </span>
                  <AnimatedNumber
                    value={result.totalInterest}
                    formatter={(v) => formatINR(Math.round(v))}
                    className="font-mono-num font-semibold text-[#0D9488] dark:text-[#2DD4BF]"
                  />
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-rose-200/80 dark:border-white/10">
                  <span className="font-semibold text-[#2A0D1E] dark:text-white">
                    Total Repayment
                  </span>
                  <AnimatedNumber
                    value={result.totalPayment}
                    formatter={(v) => formatINR(Math.round(v))}
                    className="font-mono-num font-bold text-[#2A0D1E] dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="relative h-52 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: unknown) => formatINR(Number(val))}
                    contentStyle={{
                      backgroundColor: '#2A0D1E',
                      borderColor: '#EC4899',
                      borderRadius: '12px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[11px] text-[#7D4E68] dark:text-pink-200/70">Principal</span>
                <span className="font-mono-num text-lg font-bold text-[#2A0D1E] dark:text-white">
                  {principalSharePct}%
                </span>
              </div>
            </div>
          </div>

          <div className="relative mt-4 space-y-1.5">
            <div className="h-2 w-full rounded-full bg-white/75 dark:bg-white/10 overflow-hidden flex">
              <div
                className="h-full bg-[#EC4899] transition-all duration-300"
                style={{ width: `${principalSharePct}%` }}
              />
              <div
                className="h-full bg-[#14B8A6] transition-all duration-300"
                style={{ width: `${100 - principalSharePct}%` }}
              />
            </div>
          </div>

          <div className="relative mt-5 pt-4 border-t border-rose-200/80 dark:border-white/10 flex items-center justify-between">
            <span className="text-xs text-[#7D4E68] dark:text-pink-200/70">
              Reducing-balance schedule ({result.tenureMonths} instalments)
            </span>
            <button
              type="button"
              onClick={() => setShowSchedule((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#BE185D] dark:text-[#F472B6] hover:underline"
            >
              {showSchedule ? 'Hide Schedule' : 'View Amortization'}
              {showSchedule ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showSchedule && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2 }}
            className="mt-6 border border-rose-200 dark:border-pink-900 rounded-2xl overflow-hidden"
          >
            <div className="max-h-72 overflow-y-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="bg-[#FFF7FA] dark:bg-[#2D1125] sticky top-0 text-[#643B52] dark:text-pink-100/80">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Month</th>
                    <th className="py-2.5 px-4 font-semibold text-right">EMI</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Principal</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Interest</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-100 dark:divide-pink-900/60">
                  {result.schedule.map((row) => (
                    <tr key={row.month} className="hover:bg-rose-50/70 dark:hover:bg-[#2D1125]/50">
                      <td className="py-2 px-4 font-mono-num text-[#643B52] dark:text-pink-100/80">
                        #{row.month}
                      </td>
                      <td className="py-2 px-4 text-right font-mono-num">{formatINR(row.emi)}</td>
                      <td className="py-2 px-4 text-right font-mono-num text-[#BE185D] dark:text-[#F472B6]">
                        {formatINR(row.principalPaid)}
                      </td>
                      <td className="py-2 px-4 text-right font-mono-num text-[#0D9488] dark:text-[#2DD4BF]">
                        {formatINR(row.interestPaid)}
                      </td>
                      <td className="py-2 px-4 text-right font-mono-num text-[#7D4E68] dark:text-pink-200/70">
                        {formatINR(row.remainingBalance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
