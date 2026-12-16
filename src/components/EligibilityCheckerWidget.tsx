import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Briefcase,
  UserCheck,
  Building,
  Gauge,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { formatCompactINR, formatINR, type EligibilityOutput } from '../utils/finance.ts';
import { saveEligibilityCheck } from '../lib/firebase.ts';
import { AnimatedNumber } from './MotionPrimitives.tsx';

interface EligibilityCheckerWidgetProps {
  onProceedApply?: (loanType: string, amount: number, tenureMonths: number) => void;
}

const STEP_LABELS = ['Profile & Work', 'Income & EMIs', 'Loan Goal'];

export const EligibilityCheckerWidget: React.FC<EligibilityCheckerWidgetProps> = ({
  onProceedApply,
}) => {
  const { user, profile, categories, platformSettings } = useAuth();
  const [step, setStep] = useState(1);

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [dob, setDob] = useState(profile?.dob || '1994-06-15');
  const [employmentType, setEmploymentType] = useState(profile?.employmentType || 'Salaried');
  const [monthlyIncome, setMonthlyIncome] = useState(profile?.monthlyIncome || 75000);
  const [existingEmis, setExistingEmis] = useState(8000);
  const [city, setCity] = useState(profile?.city || 'Bengaluru');
  const [loanType, setLoanType] = useState('personal-loan');
  const [requestedAmount, setRequestedAmount] = useState(600000);
  const [preferredTenureMonths, setPreferredTenureMonths] = useState(36);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<(EligibilityOutput & { disclaimer?: string }) | null>(null);
  const [savedToDb, setSavedToDb] = useState(false);

  const validateAndAdvance = (nextStep: number) => {
    setError('');
    if (step === 1) {
      if (!fullName.trim()) {
        setError('Please enter your full name to personalize the estimate.');
        return;
      }
      if (!city.trim()) {
        setError('Please enter your city of residence.');
        return;
      }
    }
    if (step === 2) {
      if (Number(monthlyIncome) <= 0) {
        setError('Monthly income must be greater than ₹0.');
        return;
      }
    }
    setStep(nextStep);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedToDb(false);
    setLoading(true);

    try {
      const response = await fetch('/api/eligibility/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim() || 'Applicant',
          dob,
          employmentType,
          monthlyIncome: Number(monthlyIncome),
          existingEmis: Number(existingEmis),
          city,
          loanType,
          requestedAmount: Number(requestedAmount),
          preferredTenureMonths: Number(preferredTenureMonths),
          maxFoirPct: platformSettings.maxFoirPct,
          minMonthlyIncome: platformSettings.minMonthlyIncome,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not compute eligibility.');
      }
      setResult(data);

      if (user && user.emailVerified) {
        await saveEligibilityCheck(user.uid, {
          fullName: fullName.trim() || user.displayName || 'Applicant',
          dob,
          employmentType,
          monthlyIncome: Number(monthlyIncome),
          existingEmis: Number(existingEmis),
          city,
          loanType,
          requestedAmount: Number(requestedAmount),
          preferredTenureMonths: Number(preferredTenureMonths),
          eligibleAmount: data.eligibleAmount,
          estimatedEmi: data.estimatedEmi,
          indicativeRate: data.indicativeRate,
          statusLabel: data.statusLabel,
        });
        setSavedToDb(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const employmentCards = [
    {
      value: 'Salaried',
      label: 'Salaried',
      desc: 'Regular monthly payroll',
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      value: 'Self-Employed Professional',
      label: 'Professional',
      desc: 'Doctors, CAs, consultants',
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      value: 'Business Owner',
      label: 'Business Owner',
      desc: 'MSME / GST enterprise',
      icon: <Building className="w-4 h-4" />,
    },
  ];

  return (
    <div className="bg-white dark:bg-[#210B1A] border border-rose-200/90 dark:border-pink-900/70 rounded-3xl p-6 sm:p-8 card-3d">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {STEP_LABELS.map((label, idx) => {
                const sNum = idx + 1;
                const isActive = step === sNum;
                const isDone = step > sNum;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      if (sNum < step) {
                        setError('');
                        setStep(sNum);
                      } else if (sNum > step) {
                        validateAndAdvance(sNum);
                      }
                    }}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      isActive
                        ? 'btn-3d-pink text-white border-rose-300'
                        : isDone
                        ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300'
                        : 'bg-[#FFF7FA] dark:bg-[#2D1125] border-rose-200 dark:border-pink-800 text-[#7D4E68] dark:text-pink-200/70'
                    }`}
                  >
                    <div className="font-mono-num text-[11px] font-bold">0{sNum}</div>
                    <div className="text-xs font-semibold truncate">{label}</div>
                  </button>
                );
              })}
            </div>
            <div className="h-1.5 w-full rounded-full bg-rose-100 dark:bg-[#2D1125] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#F472B6] via-[#EC4899] to-[#14B8A6] transition-all duration-300"
                style={{ width: `${(step / 3) * 100}%` }}
              />
            </div>
          </div>

          <div className="min-h-[255px]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="elig-step-1"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#643B52] dark:text-pink-100/80 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Ananya Sharma"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm text-[#2A0D1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#643B52] dark:text-pink-100/80 mb-1.5">
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm text-[#2A0D1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#643B52] dark:text-pink-100/80 mb-2">
                      Employment Profile
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {employmentCards.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setEmploymentType(opt.value)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            employmentType === opt.value
                              ? 'bg-rose-50 dark:bg-pink-950/60 border-[#EC4899] text-[#2A0D1E] dark:text-white shadow-sm'
                              : 'bg-[#FFF7FA] dark:bg-[#2D1125] border-rose-200 dark:border-pink-800 text-[#643B52] dark:text-pink-100/80 hover:border-[#EC4899]/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 font-semibold text-xs text-[#BE185D] dark:text-[#F472B6]">
                            {opt.icon}
                            <span>{opt.label}</span>
                          </div>
                          <div className="text-[11px] text-[#7D4E68] dark:text-pink-200/70 mt-1">
                            {opt.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#643B52] dark:text-pink-100/80 mb-1.5">
                      City of Residence
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai, Bengaluru, Delhi..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm text-[#2A0D1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                    />
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="elig-step-2"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div className="p-4 rounded-2xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <label className="text-xs font-semibold text-[#643B52] dark:text-pink-100/80">
                        Net Monthly Income (₹)
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        step={5000}
                        value={monthlyIncome}
                        onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value)))}
                        className="w-32 px-3 py-1.5 rounded-lg bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 text-right text-sm font-mono-num font-semibold text-[#2A0D1E] dark:text-white"
                      />
                    </div>
                    <input
                      type="range"
                      min={15000}
                      max={500000}
                      step={5000}
                      value={Math.min(500000, monthlyIncome)}
                      onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                      className="w-full onebank-slider bg-rose-200 dark:bg-pink-900"
                    />
                    <div className="flex justify-between text-[11px] text-[#7D4E68] tabular-nums">
                      <span>₹15,000</span>
                      <span>₹5,00,000+</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <label className="text-xs font-semibold text-[#643B52] dark:text-pink-100/80">
                        Existing Monthly EMIs (₹)
                      </label>
                      <input
                        type="number"
                        required
                        min={0}
                        step={1000}
                        value={existingEmis}
                        onChange={(e) => setExistingEmis(Math.max(0, Number(e.target.value)))}
                        className="w-32 px-3 py-1.5 rounded-lg bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 text-right text-sm font-mono-num font-semibold text-[#2A0D1E] dark:text-white"
                      />
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={150000}
                      step={2000}
                      value={Math.min(150000, existingEmis)}
                      onChange={(e) => setExistingEmis(Number(e.target.value))}
                      className="w-full onebank-slider bg-rose-200 dark:bg-pink-900"
                    />
                    <div className="flex justify-between text-[11px] text-[#7D4E68] tabular-nums">
                      <span>₹0 (Debt-Free)</span>
                      <span>₹1,50,000</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="elig-step-3"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-[#643B52] dark:text-pink-100/80 mb-2">
                      Select Loan Category
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {categories.map((cat) => (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => setLoanType(cat.slug)}
                          className={`px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-all ${
                            loanType === cat.slug
                              ? 'bg-[#EC4899] text-white border-[#EC4899]'
                              : 'bg-[#FFF7FA] dark:bg-[#2D1125] border-rose-200 dark:border-pink-800 text-[#2A0D1E] dark:text-pink-100 hover:border-[#EC4899]/60'
                          }`}
                        >
                          <div className="truncate">{cat.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#643B52] dark:text-pink-100/80 mb-1.5">
                        Required Loan Amount (₹)
                      </label>
                      <input
                        type="number"
                        required
                        min={10000}
                        step={25000}
                        value={requestedAmount}
                        onChange={(e) => setRequestedAmount(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm font-mono-num text-[#2A0D1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#643B52] dark:text-pink-100/80 mb-1.5">
                        Preferred Tenure (Months)
                      </label>
                      <select
                        value={preferredTenureMonths}
                        onChange={(e) => setPreferredTenureMonths(Number(e.target.value))}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm text-[#2A0D1E] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                      >
                        <option value={12}>12 Months (1 Year)</option>
                        <option value={24}>24 Months (2 Years)</option>
                        <option value={36}>36 Months (3 Years)</option>
                        <option value={48}>48 Months (4 Years)</option>
                        <option value={60}>60 Months (5 Years)</option>
                        <option value={84}>84 Months (7 Years)</option>
                        <option value={120}>120 Months (10 Years)</option>
                        <option value={240}>240 Months (20 Years)</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pt-2 flex items-center justify-between gap-3 border-t border-rose-100 dark:border-pink-900">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep((s) => s - 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-pink-800 text-xs font-semibold text-[#2A0D1E] dark:text-pink-100 hover:bg-rose-50 dark:hover:bg-[#2D1125]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>
            ) : (
              <span className="text-xs text-[#7D4E68]">Step {step} of 3</span>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => validateAndAdvance(step + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold disabled:opacity-60"
              >
                {loading ? 'Calculating Estimate...' : 'Check Indicative Eligibility'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        {/* Light Pink Financial Output Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#FFEBF2] via-[#FFF7FA] to-[#FCE0EC] dark:from-[#160711] dark:to-[#2D1125] text-[#2A0D1E] dark:text-white rounded-2xl p-6 border border-rose-200 dark:border-pink-800/70 flex flex-col justify-between relative overflow-hidden">
          <div
            className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full pointer-events-none opacity-50 dark:opacity-25 blur-2xl"
            style={{ background: 'radial-gradient(circle, #F9A8D4 0%, transparent 70%)' }}
          />
          {result ? (
            <motion.div
              key={`${result.eligibleAmount}-${result.foirRatioPct}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-[#BE185D] dark:text-[#F472B6] font-semibold">
                    Preliminary Estimate · {result.suggestedCategory}
                  </div>
                  <div className="font-display text-xl font-bold mt-1 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#0D9488] dark:text-[#2DD4BF]" />
                    {result.statusLabel}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-rose-200/80 dark:border-white/10">
                <div>
                  <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                    Est. Eligible Amount
                  </div>
                  <div className="font-mono-num text-2xl font-bold text-[#BE185D] dark:text-[#F472B6] mt-0.5">
                    <AnimatedNumber
                      value={result.eligibleAmount}
                      formatter={(v) => formatINR(Math.round(v))}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                    Estimated Monthly EMI
                  </div>
                  <div className="font-mono-num text-2xl font-bold text-[#2A0D1E] dark:text-white mt-0.5">
                    <AnimatedNumber
                      value={result.estimatedEmi}
                      formatter={(v) => formatINR(Math.round(v))}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">Indicative Rate</div>
                  <div className="font-mono-num text-base font-semibold text-[#0D9488] dark:text-[#2DD4BF] mt-0.5">
                    {result.indicativeRate}% p.a.
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">
                    Projected FOIR Ratio
                  </div>
                  <div className="font-mono-num text-base font-semibold text-[#2A0D1E] dark:text-white mt-0.5">
                    {result.foirRatioPct}%
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#7D4E68] dark:text-pink-200/70">
                  <span>Debt-to-Income Load (FOIR)</span>
                  <span className="font-mono-num text-[#2A0D1E] dark:text-pink-100 font-semibold">
                    {result.foirRatioPct}% / {platformSettings.maxFoirPct}% cap
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/80 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      result.foirRatioPct <= platformSettings.maxFoirPct
                        ? 'bg-gradient-to-r from-[#EC4899] to-[#14B8A6]'
                        : 'bg-amber-500'
                    }`}
                    style={{ width: `${Math.min(100, result.foirRatioPct)}%` }}
                  />
                </div>
              </div>

              <p className="text-xs text-[#643B52] dark:text-pink-100/80 leading-relaxed">
                {result.notes}
              </p>

              <div className="p-3 rounded-xl bg-white/80 dark:bg-white/5 border border-rose-200 dark:border-white/10 text-[11px] text-[#643B52] dark:text-pink-100/80 leading-relaxed">
                {result.disclaimer}
                {savedToDb && (
                  <span className="block mt-1 text-[#0D9488] dark:text-[#2DD4BF] font-semibold">
                    Saved to your 1BANK account history.
                  </span>
                )}
              </div>

              {onProceedApply && (
                <button
                  type="button"
                  onClick={() =>
                    onProceedApply(
                      loanType,
                      Math.min(requestedAmount, result.eligibleAmount || requestedAmount),
                      preferredTenureMonths,
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-bold"
                >
                  Start Application With Estimate
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          ) : (
            <div className="relative h-full flex flex-col justify-between space-y-5 py-2">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-700 flex items-center justify-center shadow-sm">
                  <Gauge className="w-5 h-5 text-[#BE185D] dark:text-[#F472B6]" />
                </div>
                <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                  FOIR-Based Preliminary Engine
                </div>
                <h3 className="font-display text-xl font-bold text-[#2A0D1E] dark:text-white">
                  Instant Borrowing Capacity Estimate
                </h3>
                <p className="text-sm text-[#643B52] dark:text-pink-100/80 leading-relaxed">
                  Complete the 3 quick steps to view your estimated eligible loan limit, indicative
                  interest rate, and projected EMI capacity.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white/85 dark:bg-white/5 border border-rose-200 dark:border-white/10 space-y-2 text-xs">
                <div className="flex justify-between text-[#643B52] dark:text-pink-100/80">
                  <span>Current Selection</span>
                  <span className="font-semibold text-[#2A0D1E] dark:text-white">
                    {categories.find((c) => c.slug === loanType)?.name || loanType}
                  </span>
                </div>
                <div className="flex justify-between text-[#643B52] dark:text-pink-100/80">
                  <span>Target Amount</span>
                  <span className="font-mono-num text-[#BE185D] dark:text-[#F472B6] font-semibold">
                    {formatCompactINR(requestedAmount)} · {preferredTenureMonths} mo
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-rose-200/80 dark:border-white/10 text-[11px] text-[#7D4E68] dark:text-pink-200/70">
                Calculates an indicative estimate using configurable FOIR rules with zero credit
                bureau impact.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
