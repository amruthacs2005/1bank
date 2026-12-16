import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import {
  LayoutDashboard,
  User,
  FileText,
  Compass,
  Scale,
  Calculator,
  CheckSquare,
  FolderLock,
  Bell,
  LifeBuoy,
  Settings,
  LogOut,
  Plus,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  cancelCustomerApplication,
  createDemoApplicationDocument,
  createSupportTicket,
  fetchApplicationStatusHistory,
  fetchCustomerApplications,
  fetchUserDocuments,
  fetchUserEligibilityChecks,
  fetchUserNotifications,
  fetchUserTickets,
  markNotificationRead,
  updatePassword,
  updateUserProfile,
} from '../lib/firebase.ts';
import { formatCompactINR, formatINR } from '../utils/finance.ts';
import { LoanApplicationWizard } from '../components/LoanApplicationWizard.tsx';
import { EligibilityCheckerWidget } from '../components/EligibilityCheckerWidget.tsx';
import { EmiCalculatorWidget } from '../components/EmiCalculatorWidget.tsx';
import {
  EmptyStateIllustration,
  LOAN_CATEGORY_IMAGE_MAP,
  ProfileShieldIllustration,
  ResilientImage,
} from '../components/FintechIllustrations.tsx';
import { AnimatedNumber, DashboardSkeleton, Tilt3DCard } from '../components/MotionPrimitives.tsx';
import type {
  ApplicationDocument,
  ApplicationStatus,
  EligibilityCheckRecord,
  LoanApplication,
  NotificationItem,
  StatusHistoryEntry,
  SupportTicket,
} from '../types/bank.ts';

type TabKey =
  | 'overview'
  | 'profile'
  | 'applications'
  | 'apply'
  | 'explore'
  | 'compare'
  | 'eligibility'
  | 'emi'
  | 'documents'
  | 'notifications'
  | 'support'
  | 'settings';

interface CustomerDashboardProps {
  initialTab?: TabKey;
  prefill?: { loanType?: string; amount?: number; tenure?: number; productId?: string } | null;
  navigate: (path: string) => void;
}

const PROGRESS_STAGES: ApplicationStatus[] = [
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Disbursed',
];

function getStageProgressIndex(status: ApplicationStatus): number {
  if (status === 'Documents Required') return 2;
  const idx = PROGRESS_STAGES.indexOf(status);
  return idx >= 0 ? idx : 1;
}

export const CustomerDashboardPage: React.FC<CustomerDashboardProps> = ({
  initialTab = 'overview',
  prefill = null,
  navigate,
}) => {
  const { authReady, user, profile, categories, products, theme, toggleTheme, logout, refreshProfile } =
    useAuth();

  const [tab, setTab] = useState<TabKey>(initialTab);
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const [eligibilityHistory, setEligibilityHistory] = useState<EligibilityCheckRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [selectedApp, setSelectedApp] = useState<LoanApplication | null>(null);
  const [appTimeline, setAppTimeline] = useState<StatusHistoryEntry[]>([]);
  const [editingApp, setEditingApp] = useState<LoanApplication | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState<{
    refNumber: string;
    status: string;
  } | null>(null);

  // Profile form state
  const [profName, setProfName] = useState('');
  const [profMobile, setProfMobile] = useState('');
  const [profDob, setProfDob] = useState('');
  const [profCity, setProfCity] = useState('');
  const [profState, setProfState] = useState('');
  const [profAddress, setProfAddress] = useState('');
  const [profPin, setProfPin] = useState('');
  const [profEmp, setProfEmp] = useState('Salaried');
  const [profIncome, setProfIncome] = useState(0);
  const [profMsg, setProfMsg] = useState('');

  // Support form state
  const [tktSubject, setTktSubject] = useState('');
  const [tktMsg, setTktMsg] = useState('');
  const [tktStatus, setTktStatus] = useState('');

  // Password change state
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (profile) {
      setProfName(profile.fullName || '');
      setProfMobile(profile.mobile || '');
      setProfDob(profile.dob || '');
      setProfCity(profile.city || '');
      setProfState(profile.state || '');
      setProfAddress(profile.address || '');
      setProfPin(profile.pincode || '');
      setProfEmp(profile.employmentType || 'Salaried');
      setProfIncome(profile.monthlyIncome || 0);
    }
  }, [profile]);

  const loadPortalData = useCallback(async () => {
    if (!user || !user.emailVerified) return;
    setLoading(true);
    try {
      const [apps, docs, elig, notifs, tkts] = await Promise.all([
        fetchCustomerApplications(user.uid),
        fetchUserDocuments(user.uid),
        fetchUserEligibilityChecks(user.uid),
        fetchUserNotifications(user.uid),
        fetchUserTickets(user.uid),
      ]);
      setApplications(apps);
      setDocuments(docs);
      setEligibilityHistory(elig);
      setNotifications(notifs);
      setTickets(tkts);
    } catch (err) {
      console.error('Failed to load portal data:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user && user.emailVerified) {
      void loadPortalData();
    } else if (authReady) {
      setLoading(false);
    }
  }, [authReady, user, loadPortalData]);

  const openApplicationTimeline = async (app: LoanApplication) => {
    setSelectedApp(app);
    try {
      const hist = await fetchApplicationStatusHistory(app.id);
      setAppTimeline(hist);
    } catch {
      setAppTimeline([]);
    }
  };

  const chartSeries = useMemo(() => {
    if (applications.length > 0) {
      return applications.slice(0, 5).map((a) => ({
        name: a.loanType.replace(' Loan', ''),
        amount: Math.round(a.requestedAmount / 1000),
      }));
    }
    return categories.slice(0, 4).map((c) => ({
      name: c.name.replace(' Loan', ''),
      amount: Math.round(Math.min(2500000, c.amountMax) / 1000),
    }));
  }, [applications, categories]);

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-12">
        <DashboardSkeleton />
      </div>
    );
  }

  if (!user || !user.emailVerified) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#2A0D1E] dark:text-white">
          Sign In Required
        </h1>
        <p className="text-sm text-[#643B52] dark:text-pink-100/80">
          Please sign in with a verified account to access your personal 1BANK dashboard and loan
          applications.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="px-6 py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const activeAppsCount = applications.filter(
    (a) => !['Cancelled', 'Rejected', 'Disbursed'].includes(a.status),
  ).length;
  const recommendedProducts = products
    .filter((p) => p.isActive && p.minIncome <= (profile?.monthlyIncome || 50000))
    .slice(0, 3);

  const menuItems: { key: TabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
    { key: 'applications', label: 'My Applications', icon: <FileText className="w-4 h-4" /> },
    { key: 'explore', label: 'Explore Loans', icon: <Compass className="w-4 h-4" /> },
    { key: 'compare', label: 'Loan Comparison', icon: <Scale className="w-4 h-4" /> },
    { key: 'eligibility', label: 'Eligibility Checker', icon: <CheckSquare className="w-4 h-4" /> },
    { key: 'emi', label: 'EMI Calculator', icon: <Calculator className="w-4 h-4" /> },
    { key: 'documents', label: 'Uploaded Documents', icon: <FolderLock className="w-4 h-4" /> },
    {
      key: 'notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      badge: unreadCount,
    },
    { key: 'support', label: 'Support', icon: <LifeBuoy className="w-4 h-4" /> },
    { key: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const profileCompletionPct = profile?.profileCompletion ?? 20;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-4 space-y-1.5">
          <div className="px-3 py-3 border-b border-pink-100 dark:border-pink-900/60 mb-2">
            <div className="text-xs text-[#DB2777] dark:text-[#F472B6] font-medium">Customer Portal</div>
            <div className="font-display font-bold text-sm text-[#2A0D1E] dark:text-white truncate">
              {profile?.fullName || user.displayName || user.email}
            </div>
          </div>

          {menuItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                if (item.key === 'compare') {
                  navigate('/compare');
                  return;
                }
                setTab(item.key);
                setSubmissionSuccess(null);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                tab === item.key
                  ? 'btn-3d-pink text-white'
                  : 'text-[#643B52] dark:text-pink-100/80 hover:bg-[#FFF7FA] dark:hover:bg-[#2D1125]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge ? (
                <span className="font-mono-num text-[11px] font-bold">{item.badge}</span>
              ) : null}
            </button>
          ))}

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors mt-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </aside>

        {/* Main Viewport */}
        <main className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <>
              {/* Welcome Banner with Profile Completion Ring */}
              <div className="relative card-3d bg-gradient-to-br from-[#FCE7F3] via-[#FFF7FA] to-[#FBCFE8] dark:from-[#160711] dark:via-[#210B1A] dark:to-[#3B102E] text-[#2A0D1E] dark:text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 overflow-hidden border border-pink-200 dark:border-pink-800/70">
                <div
                  className="absolute -right-20 -top-20 w-64 h-64 rounded-full pointer-events-none opacity-45 blur-2xl"
                  style={{ background: 'radial-gradient(circle, #F472B6 0%, transparent 70%)' }}
                />
                <div className="relative flex items-center gap-5">
                  <ProfileShieldIllustration pct={profileCompletionPct} />
                  <div>
                    <div className="text-xs text-[#DB2777] dark:text-[#F9A8D4] font-semibold">
                      Welcome Back · Personal Borrowing Hub
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1 text-[#2A0D1E] dark:text-white">
                      Hello, {profile?.fullName?.split(' ')[0] || 'Borrower'}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#643B52] dark:text-pink-100/80 mt-1">
                      Track active loan milestones, saved eligibility estimates, and document
                      statuses.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingApp(null);
                    setTab('apply');
                  }}
                  className="relative inline-flex items-center gap-2 px-5 py-3 rounded-xl btn-3d-pink text-white text-xs font-semibold shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Start New Application
                </button>
              </div>

              {loading ? (
                <DashboardSkeleton />
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-5">
                      <div className="text-xs text-[#643B52] dark:text-pink-200/70">Profile Completion</div>
                      <div className="font-mono-num text-2xl font-bold text-[#EC4899] mt-1">
                        <AnimatedNumber value={profileCompletionPct} formatter={(v) => `${Math.round(v)}%`} />
                      </div>
                    </div>
                    <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-5">
                      <div className="text-xs text-[#643B52] dark:text-pink-200/70">Active Applications</div>
                      <div className="font-mono-num text-2xl font-bold text-[#2A0D1E] dark:text-white mt-1">
                        <AnimatedNumber value={activeAppsCount} />
                      </div>
                    </div>
                    <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-5">
                      <div className="text-xs text-[#643B52] dark:text-pink-200/70">Latest Eligibility</div>
                      <div className="font-mono-num text-2xl font-bold text-[#0D9488] dark:text-[#5EEAD4] mt-1">
                        {eligibilityHistory[0]
                          ? formatCompactINR(eligibilityHistory[0].eligibleAmount)
                          : 'Check Now'}
                      </div>
                    </div>
                    <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-5">
                      <div className="text-xs text-[#643B52] dark:text-pink-200/70">Unread Alerts</div>
                      <div className="font-mono-num text-2xl font-bold text-[#2A0D1E] dark:text-white mt-1">
                        <AnimatedNumber value={unreadCount} />
                      </div>
                    </div>
                  </div>

                  {/* Financial Chart + Recommendations */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display text-lg font-bold">
                          {applications.length > 0
                            ? 'Loan Request Overview (₹K)'
                            : 'Category Capacity Benchmarks (₹K)'}
                        </h2>
                        <button
                          type="button"
                          onClick={() => setTab('emi')}
                          className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]"
                        >
                          EMI Planner
                        </button>
                      </div>
                      <div className="h-48 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={chartSeries}>
                            <XAxis dataKey="name" stroke="#8D5B74" fontSize={11} />
                            <YAxis stroke="#8D5B74" fontSize={11} />
                            <Tooltip
                              formatter={(val: unknown) => `₹${Number(val).toLocaleString('en-IN')}K`}
                              contentStyle={{
                                backgroundColor: '#160711',
                                borderColor: '#EC4899',
                                borderRadius: '10px',
                                color: '#FFF',
                                fontSize: '12px',
                              }}
                            />
                            <Bar dataKey="amount" fill="#EC4899" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-6 space-y-4">
                      <h2 className="font-display text-lg font-bold">
                        Smart Loan Recommendations (Illustrative)
                      </h2>
                      <div className="space-y-3">
                        {recommendedProducts.map((p) => (
                          <div
                            key={p.id}
                            className="p-3.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-100 dark:border-pink-800/60 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <div className="text-xs text-[#643B52] dark:text-pink-200/70 truncate">{p.lenderName}</div>
                              <div className="text-sm font-semibold truncate">{p.title}</div>
                              <div className="text-xs font-mono-num text-[#DB2777] dark:text-[#F472B6]">
                                From {p.interestRateMin}% p.a.
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTab('apply')}
                              className="px-3 py-1.5 rounded-lg btn-3d-pink text-white text-xs font-semibold shrink-0"
                            >
                              Select
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recent Applications */}
                  <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-lg font-bold">Recent Applications</h2>
                      <button
                        type="button"
                        onClick={() => setTab('applications')}
                        className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]"
                      >
                        View All
                      </button>
                    </div>
                    {applications.length === 0 ? (
                      <div className="text-sm text-[#643B52] dark:text-pink-200/70 py-6 text-center space-y-3">
                        <EmptyStateIllustration kind="applications" />
                        <p>No loan applications started yet.</p>
                        <button
                          type="button"
                          onClick={() => setTab('apply')}
                          className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                        >
                          Apply for a Loan
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-pink-100 dark:divide-pink-900/60">
                        {applications.slice(0, 4).map((app) => (
                          <div
                            key={app.id}
                            onClick={() => {
                              setTab('applications');
                              void openApplicationTimeline(app);
                            }}
                            className="py-3 flex items-center justify-between cursor-pointer hover:bg-[#FFF7FA] dark:hover:bg-[#2D1125] px-2 rounded-lg"
                          >
                            <div>
                              <div className="text-sm font-semibold">{app.loanType}</div>
                              <div className="text-xs text-[#643B52] dark:text-pink-200/70 font-mono-num">
                                {app.referenceNumber} · {formatINR(app.requestedAmount)}
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">{app.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {tab === 'applications' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">My Loan Applications</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingApp(null);
                    setTab('apply');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                >
                  <Plus className="w-4 h-4" />
                  New Application
                </button>
              </div>

              {applications.length === 0 ? (
                <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-10 text-center space-y-3">
                  <EmptyStateIllustration kind="applications" />
                  <p className="text-sm text-[#643B52] dark:text-pink-200/70">You have not created any applications yet.</p>
                  <button
                    type="button"
                    onClick={() => setTab('apply')}
                    className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                  >
                    Start First Application
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => {
                    const stageIdx = getStageProgressIndex(app.status);
                    const isTerminalNegative =
                      app.status === 'Rejected' || app.status === 'Cancelled';
                    return (
                      <motion.div
                        key={app.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-5 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-mono-num text-[#643B52] dark:text-pink-200/70">
                              {app.referenceNumber} · Demo Mode
                            </div>
                            <h3 className="font-display text-lg font-bold">
                              {app.loanType} — {formatINR(app.requestedAmount)}
                            </h3>
                            <div className="text-xs text-[#643B52] dark:text-pink-200/70">
                              Tenure: {app.preferredTenureMonths} months · Status:{' '}
                              <strong className="text-[#DB2777] dark:text-[#F472B6]">
                                {app.status}
                              </strong>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void openApplicationTimeline(app)}
                              className="px-3.5 py-2 rounded-xl border border-pink-200 dark:border-pink-800 text-xs font-semibold"
                            >
                              Track Timeline
                            </button>
                            {(app.status === 'Draft' || app.status === 'Documents Required') && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingApp(app);
                                  setTab('apply');
                                }}
                                className="px-3.5 py-2 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                              >
                                Continue / Edit
                              </button>
                            )}
                            {(app.status === 'Draft' || app.status === 'Submitted') && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await cancelCustomerApplication(user.uid, app.id, app.status);
                                  await loadPortalData();
                                }}
                                className="px-3.5 py-2 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Visual Loan Progress Tracker */}
                        {!isTerminalNegative && (
                          <div className="pt-2">
                            <div className="grid grid-cols-5 gap-1.5">
                              {PROGRESS_STAGES.map((stageName, i) => {
                                const reached = i <= stageIdx;
                                return (
                                  <div key={stageName} className="space-y-1.5">
                                    <div
                                      className={`h-1.5 rounded-full transition-colors ${
                                        reached
                                          ? 'bg-gradient-to-r from-[#EC4899] to-[#14B8A6]'
                                          : 'bg-pink-100 dark:bg-pink-950'
                                      }`}
                                    />
                                    <div
                                      className={`text-[10px] font-medium truncate ${
                                        reached ? 'text-[#2A0D1E] dark:text-white' : 'text-[#8D5B74] dark:text-pink-200/50'
                                      }`}
                                    >
                                      {stageName}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {(app.adminComment || app.rejectionReason) && (
                          <div className="p-3 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] text-xs text-[#643B52] dark:text-pink-100">
                            <strong>Reviewer Note:</strong> {app.rejectionReason || app.adminComment}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Visual Status Timeline */}
              {selectedApp && (
                <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold">
                      Application Timeline — {selectedApp.referenceNumber}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedApp(null)}
                      className="text-xs text-[#643B52] dark:text-pink-200/70"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-3">
                    {appTimeline.map((entry) => (
                      <div key={entry.id} className="flex items-start gap-3 text-xs">
                        <Clock className="w-4 h-4 text-[#14B8A6] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-[#2A0D1E] dark:text-white">
                            {entry.fromStatus} → {entry.toStatus}
                          </div>
                          <div className="text-[#643B52] dark:text-pink-200/70">{entry.note}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'apply' && (
            <>
              {submissionSuccess ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-8 text-center space-y-4"
                >
                  <CheckCircle2 className="w-12 h-12 text-[#14B8A6] mx-auto" />
                  <h2 className="font-display text-2xl font-bold">
                    {submissionSuccess.status === 'Draft'
                      ? 'Application Saved as Draft'
                      : 'Application Submitted Successfully'}
                  </h2>
                  <p className="text-sm text-[#643B52] dark:text-pink-100/80">
                    Reference Number:{' '}
                    <strong className="font-mono-num text-[#DB2777] dark:text-[#F472B6]">
                      {submissionSuccess.refNumber}
                    </strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmissionSuccess(null);
                      setTab('applications');
                    }}
                    className="px-6 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
                  >
                    Track Application Status
                  </button>
                </motion.div>
              ) : (
                <LoanApplicationWizard
                  initialLoanType={prefill?.loanType}
                  initialAmount={prefill?.amount}
                  initialTenure={prefill?.tenure}
                  initialProductId={prefill?.productId}
                  editingApplication={editingApp}
                  onCancel={() => setTab('applications')}
                  onSuccess={async (_appId, refNumber, status) => {
                    setSubmissionSuccess({ refNumber, status });
                    setEditingApp(null);
                    await loadPortalData();
                  }}
                />
              )}
            </>
          )}

          {tab === 'profile' && (
            <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-bold">My Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    value={profMobile}
                    onChange={(e) => setProfMobile(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Date of Birth</label>
                  <input
                    type="date"
                    value={profDob}
                    onChange={(e) => setProfDob(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Employment Type</label>
                  <select
                    value={profEmp}
                    onChange={(e) => setProfEmp(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self-Employed">Self-Employed</option>
                    <option value="Business Owner">Business Owner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Monthly Income (₹)</label>
                  <input
                    type="number"
                    value={profIncome}
                    onChange={(e) => setProfIncome(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">City</label>
                  <input
                    type="text"
                    value={profCity}
                    onChange={(e) => setProfCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">State</label>
                  <input
                    type="text"
                    value={profState}
                    onChange={(e) => setProfState(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">PIN Code</label>
                  <input
                    type="text"
                    value={profPin}
                    onChange={(e) => setProfPin(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1.5">Residential Address</label>
                  <input
                    type="text"
                    value={profAddress}
                    onChange={(e) => setProfAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
              </div>
              {profMsg && <p className="text-xs text-[#0D9488] dark:text-[#5EEAD4] font-semibold">{profMsg}</p>}
              <button
                type="button"
                onClick={async () => {
                  await updateUserProfile(user.uid, {
                    fullName: profName,
                    mobile: profMobile,
                    dob: profDob,
                    city: profCity,
                    state: profState,
                    address: profAddress,
                    pincode: profPin,
                    employmentType: profEmp,
                    monthlyIncome: profIncome,
                  });
                  await refreshProfile();
                  setProfMsg('Profile saved securely.');
                }}
                className="px-6 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
              >
                Save Profile
              </button>
            </div>
          )}

          {tab === 'explore' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {categories.map((cat) => (
                <Tilt3DCard
                  key={cat.slug}
                  maxTilt={6}
                  className="group card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 hover:border-[#EC4899] rounded-2xl overflow-hidden flex flex-col justify-between transition-all"
                >
                  <div className="h-36 overflow-hidden bg-pink-50 dark:bg-[#160711] relative">
                    <ResilientImage
                      src={LOAN_CATEGORY_IMAGE_MAP[cat.slug] || LOAN_CATEGORY_IMAGE_MAP['personal-loan']}
                      alt={cat.name}
                      fallbackTitle={cat.name}
                      fallbackSlug={cat.slug}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#160711]/55 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 font-mono-num text-[11px] font-bold text-white bg-[#2A0D1E]/70 backdrop-blur-sm px-2.5 py-0.5 rounded-md">
                      {cat.indicativeRateMin}% – {cat.indicativeRateMax}% p.a.
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">{cat.name}</h3>
                      <p className="text-xs text-[#643B52] dark:text-pink-100/75 mt-1">{cat.shortDesc}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-pink-100 dark:border-pink-900/60">
                      <span className="font-mono-num text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                        Up to {formatCompactINR(cat.amountMax)}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/loans/${cat.slug}`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2A0D1E] dark:text-white hover:text-[#EC4899]"
                      >
                        Details <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Tilt3DCard>
              ))}
            </div>
          )}

          {tab === 'eligibility' && (
            <div className="space-y-6">
              <EligibilityCheckerWidget
                onProceedApply={() => {
                  setEditingApp(null);
                  setTab('apply');
                }}
              />
              {eligibilityHistory.length > 0 && (
                <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-2xl p-6 space-y-3">
                  <h3 className="font-display text-lg font-bold">Saved Eligibility History</h3>
                  <div className="divide-y divide-pink-100 dark:divide-pink-900/60 text-xs">
                    {eligibilityHistory.map((e) => (
                      <div key={e.id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <span className="font-semibold">{e.loanType}</span> · {e.statusLabel}
                        </div>
                        <div className="font-mono-num font-bold text-[#DB2777] dark:text-[#F472B6]">
                          Eligible: {formatINR(e.eligibleAmount)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'emi' && (
            <EmiCalculatorWidget onApplyClick={() => setTab('apply')} />
          )}

          {tab === 'documents' && (
            <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">Uploaded Demo Documents</h2>
                {applications[0] && (
                  <button
                    type="button"
                    onClick={async () => {
                      await createDemoApplicationDocument(
                        user.uid,
                        applications[0].id,
                        'Bank Statements (Demo Sample)',
                        `demo_statement_${Date.now()}.pdf`,
                        184200,
                        'application/pdf',
                      );
                      await loadPortalData();
                    }}
                    className="px-4 py-2 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                  >
                    + Attach Sample Document
                  </button>
                )}
              </div>
              {documents.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <EmptyStateIllustration kind="documents" />
                  <p className="text-sm text-[#643B52] dark:text-pink-200/70">
                    No demo documents uploaded yet. Start or edit an application to attach files.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-pink-100 dark:divide-pink-900/60 text-xs sm:text-sm">
                  {documents.map((d) => (
                    <div key={d.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <div className="font-semibold">{d.docType}</div>
                        <div className="text-xs text-[#643B52] dark:text-pink-200/70">
                          {d.fileName} {d.reviewerNote ? `· Note: ${d.reviewerNote}` : ''}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
                        {d.verificationStatus}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Notifications</h2>
              {notifications.length === 0 ? (
                <div className="py-8 text-center space-y-3">
                  <EmptyStateIllustration kind="notifications" />
                  <p className="text-sm text-[#643B52] dark:text-pink-200/70">You are all caught up.</p>
                </div>
              ) : (
                <div className="divide-y divide-pink-100 dark:divide-pink-900/60">
                  {notifications.map((n) => (
                    <div key={n.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold">{n.title}</div>
                        <div className="text-xs text-[#643B52] dark:text-pink-200/70 mt-0.5">{n.message}</div>
                      </div>
                      {!n.isRead && (
                        <button
                          type="button"
                          onClick={async () => {
                            await markNotificationRead(n.id);
                            await loadPortalData();
                          }}
                          className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6] shrink-0"
                        >
                          Mark Read
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-6">
              <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-6 space-y-4">
                <h2 className="font-display text-xl font-bold">Raise a Support Ticket</h2>
                <div className="space-y-3">
                  <input
                    type="text"
                    value={tktSubject}
                    onChange={(e) => setTktSubject(e.target.value)}
                    placeholder="Subject"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                  <textarea
                    rows={3}
                    value={tktMsg}
                    onChange={(e) => setTktMsg(e.target.value)}
                    placeholder="Describe how our team can assist..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                  {tktStatus && <p className="text-xs text-[#0D9488] dark:text-[#5EEAD4]">{tktStatus}</p>}
                  <button
                    type="button"
                    onClick={async () => {
                      if (!tktSubject.trim() || !tktMsg.trim()) return;
                      await createSupportTicket(user.uid, {
                        name: profile?.fullName || 'Customer',
                        email: user.email || '',
                        subject: tktSubject,
                        category: 'Portal Support',
                        message: tktMsg,
                      });
                      setTktSubject('');
                      setTktMsg('');
                      setTktStatus('Support ticket submitted.');
                      await loadPortalData();
                    }}
                    className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                  >
                    Submit Ticket
                  </button>
                </div>
              </div>

              {tickets.length > 0 && (
                <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-6 space-y-3">
                  <h3 className="font-display text-lg font-bold">My Support Tickets</h3>
                  <div className="divide-y divide-pink-100 dark:divide-pink-900/60 text-xs">
                    {tickets.map((t) => (
                      <div key={t.id} className="py-3 space-y-1">
                        <div className="flex justify-between font-semibold">
                          <span>{t.subject}</span>
                          <span className="text-[#DB2777] dark:text-[#F472B6]">{t.status}</span>
                        </div>
                        <p className="text-[#643B52] dark:text-pink-200/70">{t.message}</p>
                        {t.adminReply && (
                          <p className="text-[#0D9488] dark:text-[#5EEAD4]">
                            Reply: {t.adminReply}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-6 space-y-6">
              <h2 className="font-display text-xl font-bold">Account Settings</h2>
              <div className="flex items-center justify-between py-3 border-b border-pink-100 dark:border-pink-900/60">
                <div>
                  <div className="text-sm font-semibold">Appearance Theme</div>
                  <div className="text-xs text-[#643B52] dark:text-pink-200/70">Switch between light and dark workspace</div>
                </div>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-pink-200 dark:border-pink-800 text-xs font-semibold"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>

              <div className="space-y-3 max-w-sm">
                <div className="text-sm font-semibold">Update Account Password</div>
                <input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="New password (min 6 characters)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                />
                {pwdMsg && <p className="text-xs text-[#DB2777] dark:text-[#F472B6]">{pwdMsg}</p>}
                <button
                  type="button"
                  onClick={async () => {
                    if (newPwd.length < 6) {
                      setPwdMsg('Password must be at least 6 characters.');
                      return;
                    }
                    try {
                      await updatePassword(user, newPwd);
                      setNewPwd('');
                      setPwdMsg('Password updated.');
                    } catch {
                      setPwdMsg('Recent sign-in required to change password (or Google-managed account).');
                    }
                  }}
                  className="px-4 py-2 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                >
                  Change Password
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
