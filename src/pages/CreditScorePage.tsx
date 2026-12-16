import React, { useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { ShieldAlert, CheckCircle2, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  fetchUserCreditScoreHistory,
  saveDemoCreditScoreCheck,
} from '../lib/firebase.ts';
import { GENERATED_MEDIA, ResilientImage } from '../components/FintechIllustrations.tsx';
import { AnimatedNumber, Tilt3DCard } from '../components/MotionPrimitives.tsx';
import type { CreditScoreRequest } from '../types/bank.ts';

export const CreditScorePage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { user } = useAuth();
  const [onTimePayments, setOnTimePayments] = useState(98);
  const [utilizationPct, setUtilizationPct] = useState(24);
  const [creditAgeYears, setCreditAgeYears] = useState(5);
  const [recentEnquiries, setRecentEnquiries] = useState(1);

  const [demoScore, setDemoScore] = useState<number>(768);
  const [history, setHistory] = useState<CreditScoreRequest[]>([]);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!user || !user.emailVerified) return;
    fetchUserCreditScoreHistory(user.uid)
      .then((rows) => {
        setHistory(rows);
        if (rows.length > 0) setDemoScore(rows[0].demoScore);
      })
      .catch(() => {});
  }, [user]);

  const computeDemoScore = () => {
    const paymentScore = (onTimePayments / 100) * 210;
    const utilScore = Math.max(0, (100 - utilizationPct) / 100) * 180;
    const ageScore = Math.min(10, creditAgeYears) * 11;
    const enquiryPenalty = Math.min(8, recentEnquiries) * 14;
    return Math.round(
      Math.min(890, Math.max(350, 380 + paymentScore + utilScore + ageScore - enquiryPenalty)),
    );
  };

  const getBand = (score: number) => {
    if (score >= 760) return 'Strong (Illustrative)';
    if (score >= 700) return 'Good (Illustrative)';
    if (score >= 640) return 'Fair (Illustrative)';
    return 'Needs Improvement (Illustrative)';
  };

  const handleSimulate = async () => {
    const score = computeDemoScore();
    const band = getBand(score);
    setDemoScore(score);
    setStatusMsg('');

    if (user && user.emailVerified) {
      setSaving(true);
      try {
        await saveDemoCreditScoreCheck(user.uid, score, band);
        const updated = await fetchUserCreditScoreHistory(user.uid);
        setHistory(updated);
        setStatusMsg('Demo score snapshot saved to your account history.');
      } catch {
        setStatusMsg('Simulated locally (sign in to save snapshots).');
      } finally {
        setSaving(false);
      }
    } else {
      setStatusMsg('Simulated locally. Sign in to track demo score snapshots over time.');
    }
  };

  const chartSeries =
    history.length > 0
      ? [...history]
          .reverse()
          .map((h, i) => ({ label: `Check ${i + 1}`, score: h.demoScore }))
      : [
          { label: 'Q1 (Demo)', score: Math.max(580, demoScore - 26) },
          { label: 'Q2 (Demo)', score: Math.max(600, demoScore - 15) },
          { label: 'Q3 (Demo)', score: Math.max(620, demoScore - 6) },
          { label: 'Current (Demo)', score: demoScore },
        ];

  const gaugePct = Math.max(0, Math.min(1, (demoScore - 300) / 600));
  const arcRadius = 72;
  const halfCircumference = Math.PI * arcRadius;

  const factors = [
    { name: 'Repayment History', weight: '35%', detail: 'Timely EMI & credit card dues settlement' },
    { name: 'Credit Utilization', weight: '30%', detail: 'Keep revolving card balances under 30%' },
    { name: 'Credit History Age', weight: '15%', detail: 'Older active accounts add stability' },
    { name: 'Credit Mix', weight: '10%', detail: 'Balanced secured and unsecured facilities' },
    { name: 'Recent Hard Enquiries', weight: '10%', detail: 'Avoid clustering multiple applications' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <strong>Demo Credit Education Mode:</strong> 1BANK is not connected to a live credit
          bureau (CIBIL, Experian, Equifax, or CRIF) in this environment. This tool provides an
          educational demo credit health simulator and does not pull or fabricate official bureau
          reports.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Simulator Controls */}
        <div className="lg:col-span-6 bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-3xl p-6 sm:p-8 space-y-6 card-3d">
          <div>
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              Interactive Credit Health Simulator (Demo)
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A0D1E] dark:text-white mt-1">
              Explore How Credit Habits Affect Your Score
            </h1>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>On-Time Payments (%)</span>
                <span className="font-mono-num">{onTimePayments}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                value={onTimePayments}
                onChange={(e) => setOnTimePayments(Number(e.target.value))}
                className="w-full onebank-slider bg-rose-200/80 dark:bg-pink-900/60"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>Credit Card Utilization (%)</span>
                <span className="font-mono-num">{utilizationPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={utilizationPct}
                onChange={(e) => setUtilizationPct(Number(e.target.value))}
                className="w-full onebank-slider bg-rose-200/80 dark:bg-pink-900/60"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>Credit History Age (Years)</span>
                <span className="font-mono-num">{creditAgeYears} yrs</span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                value={creditAgeYears}
                onChange={(e) => setCreditAgeYears(Number(e.target.value))}
                className="w-full onebank-slider bg-rose-200/80 dark:bg-pink-900/60"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>Recent Credit Enquiries (Last 6 Months)</span>
                <span className="font-mono-num">{recentEnquiries}</span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                value={recentEnquiries}
                onChange={(e) => setRecentEnquiries(Number(e.target.value))}
                className="w-full onebank-slider bg-rose-200/80 dark:bg-pink-900/60"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSimulate}
              disabled={saving}
              className="px-6 py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold"
            >
              {saving ? 'Saving Demo Check...' : 'Generate Demo Score Estimate'}
            </button>
            {!user && (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-4 py-3 rounded-xl border border-rose-200 dark:border-pink-800 text-xs font-semibold"
              >
                Sign In to Save History
              </button>
            )}
          </div>
          {statusMsg && (
            <p className="text-xs font-medium text-[#BE185D] dark:text-[#F472B6]">{statusMsg}</p>
          )}
        </div>

        {/* Light Pink 3D Score Gauge & Trend Chart */}
        <Tilt3DCard
          maxTilt={4}
          className="lg:col-span-6 bg-gradient-to-br from-[#FFEBF2] via-[#FFF7FA] to-[#FCE0EC] dark:from-[#160711] dark:to-[#210B1A] text-[#2A0D1E] dark:text-white rounded-3xl p-6 sm:p-8 space-y-6 border border-rose-200 dark:border-pink-800/70 card-3d"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="relative w-48 h-28 flex items-end justify-center shrink-0">
              <svg viewBox="0 0 180 100" className="w-full h-full" aria-hidden="true">
                <defs>
                  <linearGradient id="credit_arc_pink" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#EC4899" />
                    <stop offset="100%" stopColor="#14B8A6" />
                  </linearGradient>
                </defs>
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke="rgba(236,72,153,0.18)"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 18 90 A 72 72 0 0 1 162 90"
                  fill="none"
                  stroke="url(#credit_arc_pink)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={halfCircumference}
                  strokeDashoffset={halfCircumference * (1 - gaugePct)}
                  style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }}
                />
              </svg>
              <div className="absolute bottom-1 text-center">
                <div className="font-mono-num text-4xl font-extrabold text-[#BE185D] dark:text-[#F472B6]">
                  <AnimatedNumber value={demoScore} />
                </div>
                <div className="text-[11px] text-[#7D4E68] dark:text-pink-200/70">300 – 900</div>
              </div>
            </div>

            <div className="space-y-1 text-center sm:text-left flex-1">
              <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                Simulated Demo Health Score
              </div>
              <div className="font-display text-2xl font-bold text-[#2A0D1E] dark:text-white">
                {getBand(demoScore)}
              </div>
              <p className="text-xs text-[#643B52] dark:text-pink-100/75 leading-relaxed">
                Adjust payment regularity and credit card utilization sliders to see how credit
                behaviours shape illustrative score bands.
              </p>
            </div>
          </div>

          <div className="h-52 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartSeries}>
                <defs>
                  <linearGradient id="scoreGradPink" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC4899" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" stroke="#7D4E68" fontSize={11} />
                <YAxis domain={[300, 900]} stroke="#7D4E68" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#2A0D1E',
                    borderColor: '#EC4899',
                    borderRadius: '12px',
                    color: '#FFF',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#BE185D"
                  strokeWidth={2.5}
                  fill="url(#scoreGradPink)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Tilt3DCard>
      </div>

      {/* Factors, Tips & 3D Credit Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-4 bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl overflow-hidden card-3d flex flex-col justify-between">
          <ResilientImage
            src={GENERATED_MEDIA.heroPink}
            alt="1BANK rose-gold card and financial clarity prisms"
            className="w-full aspect-[4/3] object-cover"
          />
          <div className="p-5 space-y-1">
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              Credit Health Intelligence
            </div>
            <p className="text-xs text-[#643B52] dark:text-pink-100/80 leading-relaxed">
              Consistent on-time repayments and sub-30% utilization build long-term rate leverage.
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-4 card-3d">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#EC4899]" />
            <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
              Five Score Factors
            </h2>
          </div>
          <div className="divide-y divide-rose-100 dark:divide-pink-900">
            {factors.map((f) => (
              <div key={f.name} className="py-2.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#2A0D1E] dark:text-white">{f.name}</div>
                  <div className="text-xs text-[#7D4E68] dark:text-pink-200/70">{f.detail}</div>
                </div>
                <div className="font-mono-num text-sm font-bold text-[#BE185D] dark:text-[#F472B6]">
                  {f.weight}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-4 card-3d">
          <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
            Practical Improvement Checklist
          </h2>
          <ul className="space-y-3 text-sm text-[#643B52] dark:text-pink-100/80">
            {[
              'Enable auto-debit mandates so EMI and card payments never slip past due dates.',
              'Keep credit card balances below 30% of your total sanctioned limit.',
              'Review your official bureau report periodically once an authorized bureau integration is active.',
              'Space out loan applications instead of triggering multiple concurrent hard enquiries.',
              'Keep older zero-fee credit accounts open to preserve credit history length.',
            ].map((tip) => (
              <li key={tip} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6] shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
