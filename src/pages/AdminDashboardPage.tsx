import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  LayoutDashboard,
  Users,
  FileText,
  Package,
  Building2,
  Sliders,
  FileCheck2,
  CheckCircle2,
  Activity,
  Bell,
  LifeBuoy,
  BarChart3,
  BookOpen,
  Shield,
  Settings,
  LogOut,
  Download,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { AnimatedNumber } from '../components/MotionPrimitives.tsx';
import { EmptyStateIllustration, GENERATED_MEDIA } from '../components/FintechIllustrations.tsx';
import {
  adminDeleteLoanProduct,
  adminFetchAllData,
  adminReplyTicket,
  adminSaveArticle,
  adminSaveLender,
  adminSaveLoanProduct,
  adminSavePlatformSettings,
  adminSendNotification,
  adminToggleUserStatus,
  adminUpdateApplicationStatus,
  adminVerifyDocument,
  superAdminSaveAdminMember,
} from '../lib/firebase.ts';
import { formatCompactINR, formatINR } from '../utils/finance.ts';
import type {
  AdminAuditLog,
  AdminMember,
  ApplicationDocument,
  ApplicationStatus,
  CreditScoreRequest,
  EligibilityCheckRecord,
  FinancialArticle,
  LoanApplication,
  SupportTicket,
  UserProfile,
} from '../types/bank.ts';

type AdminTab =
  | 'dashboard'
  | 'users'
  | 'applications'
  | 'products'
  | 'lenders'
  | 'eligibility'
  | 'documents'
  | 'approvals'
  | 'credit'
  | 'notifications'
  | 'support'
  | 'reports'
  | 'content'
  | 'roles'
  | 'settings';

export const AdminDashboardPage: React.FC<{ navigate: (path: string) => void }> = ({
  navigate,
}) => {
  const {
    authReady,
    user,
    adminMember,
    isAdmin,
    categories,
    lenders,
    products,
    articles,
    platformSettings,
    refreshCatalog,
    logout,
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [documents, setDocuments] = useState<ApplicationDocument[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [eligibilityChecks, setEligibilityChecks] = useState<EligibilityCheckRecord[]>([]);
  const [creditRequests, setCreditRequests] = useState<CreditScoreRequest[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [adminMembers, setAdminMembers] = useState<AdminMember[]>([]);
  const [dbArticles, setDbArticles] = useState<FinancialArticle[]>([]);

  // Filters & Selections
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('all');
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [appTypeFilter, setAppTypeFilter] = useState('all');
  const [inspectApp, setInspectApp] = useState<LoanApplication | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  // Product Editor State
  const [prodTitle, setProdTitle] = useState('');
  const [prodCategory, setProdCategory] = useState('personal-loan');
  const [prodLenderId, setProdLenderId] = useState('lender-aurum');
  const [prodRateMin, setProdRateMin] = useState(10.5);
  const [prodRateMax, setProdRateMax] = useState(14.5);
  const [prodFee, setProdFee] = useState(1.25);
  const [prodMaxAmt, setProdMaxAmt] = useState(2500000);
  const [editingProdId, setEditingProdId] = useState('');

  // Lender Editor State
  const [lenderName, setLenderName] = useState('');
  const [lenderCode, setLenderCode] = useState('');
  const [lenderType, setLenderType] = useState('Sample NBFC Partner');

  // Article Editor State
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState('Credit Score');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artContent, setArtContent] = useState('');

  // Notification Sender
  const [notifUid, setNotifUid] = useState('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');

  // Platform Settings State
  const [maxFoir, setMaxFoir] = useState(platformSettings.maxFoirPct);
  const [minIncome, setMinIncome] = useState(platformSettings.minMonthlyIncome);
  const [demoEnabled, setDemoEnabled] = useState(platformSettings.demoModeEnabled);

  // Admin Role Editor State
  const [roleUid, setRoleUid] = useState('');
  const [roleEmail, setRoleEmail] = useState('');
  const [roleName, setRoleName] = useState('');
  const [roleLevel, setRoleLevel] = useState<'staff' | 'admin' | 'super_admin'>('admin');

  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await adminFetchAllData();
      setProfiles(data.profiles);
      setApplications(data.applications);
      setDocuments(data.documents);
      setTickets(data.tickets);
      setEligibilityChecks(data.eligibilityChecks);
      setCreditRequests(data.creditRequests);
      setAuditLogs(data.auditLogs);
      setAdminMembers(data.admins);
      setDbArticles(data.allArticles);
    } catch (err) {
      console.error('Admin load error:', err);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    } else if (authReady && !isAdmin) {
      setLoading(false);
    }
  }, [authReady, isAdmin, loadAdminData]);

  const stats = useMemo(() => {
    const pending = applications.filter((a) => a.status === 'Submitted').length;
    const underReview = applications.filter((a) => a.status === 'Under Review').length;
    const approved = applications.filter(
      (a) => a.status === 'Approved' || a.status === 'Disbursed',
    ).length;
    const rejected = applications.filter((a) => a.status === 'Rejected').length;
    const totalRequested = applications.reduce((acc, a) => acc + (a.requestedAmount || 0), 0);
    return { pending, underReview, approved, rejected, totalRequested };
  }, [applications]);

  const loanTypeChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    applications.forEach((a) => {
      counts[a.loanType] = (counts[a.loanType] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [applications]);

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    applications.forEach((a) => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [applications]);

  const volumeTrendData = useMemo(() => {
    if (applications.length === 0) {
      return [
        { label: 'Batch 1', volumeK: 0 },
        { label: 'Batch 2', volumeK: 0 },
      ];
    }
    return [...applications]
      .reverse()
      .slice(-8)
      .map((a, idx) => ({
        label: a.referenceNumber.slice(-4) || `#${idx + 1}`,
        volumeK: Math.round((a.requestedAmount || 0) / 1000),
      }));
  }, [applications]);

  const exportCsv = (filename: string, rows: Record<string, unknown>[]) => {
    if (rows.length === 0) {
      showToast('No records to export.');
      return;
    }
    const headers = Object.keys(rows[0]);
    const csvContent = [
      headers.join(','),
      ...rows.map((r) =>
        headers
          .map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`)
          .join(','),
      ),
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#160711] text-white flex items-center justify-center text-sm">
        Verifying admin session...
      </div>
    );
  }

  if (!user || !isAdmin || !adminMember) {
    return (
      <div className="min-h-screen bg-[#160711] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#210B1A] border border-pink-900/60 rounded-3xl p-8 text-center space-y-4">
          <Shield className="w-10 h-10 text-rose-400 mx-auto" />
          <h1 className="font-display text-2xl font-bold">Admin Authorization Required</h1>
          <p className="text-sm text-pink-100/80">
            This portal is restricted to verified 1BANK administrators. Normal user accounts cannot
            access administrative routes.
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={() => navigate('/admin/login')}
              className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
            >
              Admin Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-xl border border-pink-800 text-sm font-semibold"
            >
              Public Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'users', label: 'User Management', icon: <Users className="w-4 h-4" /> },
    { key: 'applications', label: 'Loan Applications', icon: <FileText className="w-4 h-4" /> },
    { key: 'products', label: 'Loan Products', icon: <Package className="w-4 h-4" /> },
    { key: 'lenders', label: 'Lender Management', icon: <Building2 className="w-4 h-4" /> },
    { key: 'eligibility', label: 'Eligibility Management', icon: <Sliders className="w-4 h-4" /> },
    { key: 'documents', label: 'Document Verification', icon: <FileCheck2 className="w-4 h-4" /> },
    { key: 'approvals', label: 'Application Approvals', icon: <CheckCircle2 className="w-4 h-4" /> },
    { key: 'credit', label: 'Credit Score Requests', icon: <Activity className="w-4 h-4" /> },
    { key: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { key: 'support', label: 'Customer Support', icon: <LifeBuoy className="w-4 h-4" /> },
    { key: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'content', label: 'Website Content CMS', icon: <BookOpen className="w-4 h-4" /> },
    { key: 'roles', label: 'Admin Users & Roles', icon: <Shield className="w-4 h-4" /> },
    { key: 'settings', label: 'Settings & Audit Logs', icon: <Settings className="w-4 h-4" /> },
  ];

  const filteredUsers = profiles.filter((u) => {
    const matchesSearch =
      !userSearch ||
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesStatus = userStatusFilter === 'all' || u.status === userStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredApps = applications.filter((a) => {
    const matchesSearch =
      !appSearch ||
      a.referenceNumber.toLowerCase().includes(appSearch.toLowerCase()) ||
      a.applicantName.toLowerCase().includes(appSearch.toLowerCase());
    const matchesStatus = appStatusFilter === 'all' || a.status === appStatusFilter;
    const matchesType = appTypeFilter === 'all' || a.loanType === appTypeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const CHART_COLORS = ['#EC4899', '#14B8A6', '#F472B6', '#BE185D', '#F59E0B'];

  return (
    <div className="min-h-screen bg-[#160711] text-pink-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#1B0915] border-b lg:border-b-0 lg:border-r border-pink-950/80 p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-4">
          <div className="px-2 py-2 flex items-center justify-between">
            <BrandLogo light size="sm" />
            <span className="text-[11px] font-mono-num text-[#F472B6] font-semibold">
              {adminMember.role}
            </span>
          </div>

          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {sidebarItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left ${
                  tab === item.key
                    ? 'btn-3d-pink text-white'
                    : 'text-pink-200/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-pink-950/80 space-y-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full py-2 px-3 rounded-xl bg-white/5 text-xs font-semibold text-pink-100/80 hover:text-white text-left"
          >
            View Live Marketplace
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/admin/login');
            }}
            className="w-full flex items-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-950/40"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Operations Console */}
      <main className="flex-1 p-5 sm:p-8 space-y-6 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-pink-950/80">
          <div>
            <div className="text-xs text-[#F472B6] font-semibold">
              1BANK Enterprise Operations Console
            </div>
            <h1 className="font-display text-2xl font-bold text-white capitalize">
              {sidebarItems.find((s) => s.key === tab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-pink-200/70">
            <span>{adminMember.email}</span>
            <button
              type="button"
              onClick={() => void loadAdminData()}
              className="px-3.5 py-1.5 rounded-lg bg-[#210B1A] border border-pink-900/70 hover:border-[#EC4899] text-white font-semibold transition-colors"
            >
              Refresh Data
            </button>
          </div>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="p-3.5 rounded-xl bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-xs font-semibold text-[#5EEAD4]"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>

        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
              {[
                { label: 'Registered Users', val: profiles.length, numeric: true },
                { label: 'Total Applications', val: applications.length, numeric: true },
                { label: 'Pending Review', val: stats.pending, numeric: true },
                { label: 'Under Review', val: stats.underReview, numeric: true },
                { label: 'Approved', val: stats.approved, numeric: true },
                { label: 'Rejected', val: stats.rejected, numeric: true },
                { label: 'Total Requested', val: stats.totalRequested, numeric: false },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-[#210B1A] border border-pink-950/80 hover:border-[#EC4899]/50 rounded-2xl p-4 transition-colors"
                >
                  <div className="text-[11px] text-pink-200/70">{kpi.label}</div>
                  <div className="font-mono-num text-xl font-bold text-white mt-1">
                    {kpi.numeric ? (
                      <AnimatedNumber value={kpi.val} />
                    ) : (
                      <AnimatedNumber
                        value={kpi.val}
                        formatter={(v) => formatCompactINR(Math.round(v))}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-5">
                <h2 className="font-display text-sm font-bold mb-4">Requested Volume Trend (₹K)</h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={volumeTrendData}>
                      <defs>
                        <linearGradient id="adminVolGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#EC4899" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#EC4899" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" stroke="#C084A4" fontSize={11} />
                      <YAxis stroke="#C084A4" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1B0915',
                          borderColor: '#831843',
                          borderRadius: '10px',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="volumeK"
                        stroke="#EC4899"
                        strokeWidth={2}
                        fill="url(#adminVolGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-5">
                <h2 className="font-display text-sm font-bold mb-4">Applications by Loan Type</h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={loanTypeChartData}>
                      <XAxis dataKey="name" stroke="#C084A4" fontSize={11} />
                      <YAxis stroke="#C084A4" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1B0915',
                          borderColor: '#831843',
                          borderRadius: '10px',
                        }}
                      />
                      <Bar dataKey="count" fill="#F472B6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-5">
                <h2 className="font-display text-sm font-bold mb-4">Status Distribution</h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={75}
                        dataKey="value"
                      >
                        {statusChartData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1B0915',
                          borderColor: '#831843',
                          borderRadius: '10px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-sm font-bold">Recent Registrations</h2>
                <div className="divide-y divide-pink-950/80 text-xs">
                  {profiles.slice(0, 5).map((p) => (
                    <div key={p.uid} className="py-2.5 flex justify-between">
                      <div>
                        <div className="font-semibold text-white">{p.fullName}</div>
                        <div className="text-pink-200/70">{p.email}</div>
                      </div>
                      <span className="text-[#14B8A6]">{p.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-5 space-y-3">
                <h2 className="font-display text-sm font-bold">Recent Loan Applications</h2>
                <div className="divide-y divide-pink-950/80 text-xs">
                  {applications.slice(0, 5).map((a) => (
                    <div key={a.id} className="py-2.5 flex justify-between">
                      <div>
                        <div className="font-semibold text-white">
                          {a.referenceNumber} · {a.applicantName}
                        </div>
                        <div className="text-pink-200/70">
                          {a.loanType} · {formatINR(a.requestedAmount)}
                        </div>
                      </div>
                      <span className="text-[#F472B6] font-semibold">{a.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search customer name or email..."
                className="px-3.5 py-2 rounded-xl bg-[#210B1A] border border-pink-950/80 text-sm w-64"
              />
              <select
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#210B1A] border border-pink-950/80 text-sm"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="deactivated">Deactivated</option>
              </select>
            </div>

            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#1B0915] text-pink-200/70">
                  <tr>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Mobile / City</th>
                    <th className="py-3 px-4 text-right">Applications</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-950/80">
                  {filteredUsers.map((u) => {
                    const appCount = applications.filter((a) => a.userId === u.uid).length;
                    return (
                      <tr key={u.uid} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{u.fullName}</div>
                          <div className="text-xs text-pink-200/70">{u.email}</div>
                        </td>
                        <td className="py-3 px-4 text-xs text-pink-100/80">
                          {u.mobile || '—'} · {u.city || '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-num">{appCount}</td>
                        <td className="py-3 px-4">
                          <span
                            className={
                              u.status === 'active' ? 'text-[#14B8A6]' : 'text-rose-400'
                            }
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              const next = u.status === 'active' ? 'deactivated' : 'active';
                              await adminToggleUserStatus(user.uid, adminMember.email, u.uid, next);
                              showToast(`Updated ${u.fullName} to ${next}.`);
                              await loadAdminData();
                            }}
                            className="px-3 py-1.5 rounded-lg border border-pink-900/70 text-xs font-semibold hover:border-[#EC4899]"
                          >
                            {u.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {(tab === 'applications' || tab === 'approvals') && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                placeholder="Search reference ID or applicant..."
                className="px-3.5 py-2 rounded-xl bg-[#210B1A] border border-pink-950/80 text-sm w-64"
              />
              <select
                value={appTypeFilter}
                onChange={(e) => setAppTypeFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#210B1A] border border-pink-950/80 text-sm"
              >
                <option value="all">All Loan Types</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#210B1A] border border-pink-950/80 text-sm"
              >
                <option value="all">All Statuses</option>
                {[
                  'Draft',
                  'Submitted',
                  'Under Review',
                  'Documents Required',
                  'Approved',
                  'Rejected',
                  'Disbursed',
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#1B0915] text-pink-200/70">
                  <tr>
                    <th className="py-3 px-4">Reference</th>
                    <th className="py-3 px-4">Applicant</th>
                    <th className="py-3 px-4">Loan Type</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-950/80">
                  {filteredApps
                    .filter((a) =>
                      tab === 'approvals'
                        ? ['Submitted', 'Under Review', 'Documents Required'].includes(a.status)
                        : true,
                    )
                    .map((app) => (
                      <tr key={app.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4 font-mono-num text-[#F472B6]">
                          {app.referenceNumber}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{app.applicantName}</div>
                          <div className="text-xs text-pink-200/70">{app.applicantEmail}</div>
                        </td>
                        <td className="py-3 px-4">{app.loanType}</td>
                        <td className="py-3 px-4 text-right font-mono-num">
                          {formatINR(app.requestedAmount)}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#14B8A6]">{app.status}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setInspectApp(app);
                              setAdminNote(app.adminComment || '');
                              setRejectReason(app.rejectionReason || '');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#EC4899] hover:bg-[#DB2777] text-white text-xs font-semibold transition-colors"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Animated Inspection Modal */}
            <AnimatePresence>
              {inspectApp && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 10 }}
                    className="max-w-2xl w-full bg-[#210B1A] border border-[#EC4899]/50 rounded-3xl p-6 space-y-5 shadow-2xl"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-mono-num text-[#F472B6]">
                          {inspectApp.referenceNumber}
                        </div>
                        <h3 className="font-display text-lg font-bold text-white">
                          {inspectApp.applicantName} — {inspectApp.loanType} (
                          {formatINR(inspectApp.requestedAmount)})
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectApp(null)}
                        aria-label="Close inspection panel"
                        className="p-1.5 rounded-lg hover:bg-white/10 text-pink-200/70"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-[#160711] p-4 rounded-xl">
                      <div>
                        <span className="text-pink-200/70 block">Employment & Income</span>
                        <span>
                          {inspectApp.employmentType} · Income:{' '}
                          {formatINR(inspectApp.monthlyIncome || 0)}/mo
                        </span>
                      </div>
                      <div>
                        <span className="text-pink-200/70 block">Existing EMIs & Tenure</span>
                        <span>
                          EMIs: {formatINR(inspectApp.existingEmis || 0)} ·{' '}
                          {inspectApp.preferredTenureMonths} months
                        </span>
                      </div>
                      <div>
                        <span className="text-pink-200/70 block">Location</span>
                        <span>
                          {inspectApp.city || '—'}, {inspectApp.state || '—'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Internal / Applicant Note
                        </label>
                        <input
                          type="text"
                          value={adminNote}
                          onChange={(e) => setAdminNote(e.target.value)}
                          placeholder="Review note or document request..."
                          className="w-full px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Rejection Reason (if rejecting)
                        </label>
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Reason for rejection..."
                          className="w-full px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          'Under Review',
                          'Documents Required',
                          'Approved',
                          'Disbursed',
                          'Rejected',
                        ] as ApplicationStatus[]
                      ).map((nextStatus) => (
                        <button
                          key={nextStatus}
                          type="button"
                          onClick={async () => {
                            await adminUpdateApplicationStatus(
                              user.uid,
                              adminMember.email,
                              adminMember.role,
                              inspectApp,
                              nextStatus,
                              adminNote,
                              nextStatus === 'Rejected' ? rejectReason : undefined,
                            );
                            showToast(
                              `Application ${inspectApp.referenceNumber} updated to ${nextStatus} & logged.`,
                            );
                            setInspectApp(null);
                            await loadAdminData();
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                            nextStatus === 'Approved' || nextStatus === 'Disbursed'
                              ? 'bg-[#14B8A6] text-[#160711]'
                              : nextStatus === 'Rejected'
                              ? 'bg-rose-600 text-white'
                              : 'bg-[#EC4899] text-white'
                          }`}
                        >
                          Mark {nextStatus}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {tab === 'documents' && (
          <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Submitted Demo Documents</h2>
            {documents.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <EmptyStateIllustration kind="documents" />
                <p className="text-sm text-pink-200/70">No documents submitted yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-pink-950/80 text-xs sm:text-sm">
                {documents.map((d) => (
                  <div
                    key={d.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        {d.docType} — {d.fileName}
                      </div>
                      <div className="text-xs text-pink-200/70 font-mono-num">
                        App: {d.applicationId} · Status: {d.verificationStatus}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminVerifyDocument(
                            user.uid,
                            adminMember.email,
                            d,
                            'Verified',
                            'Demo document verified by operations.',
                          );
                          showToast(`Verified ${d.fileName}`);
                          await loadAdminData();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#14B8A6] text-[#160711] text-xs font-bold"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminVerifyDocument(
                            user.uid,
                            adminMember.email,
                            d,
                            'Reupload Required',
                            'Please upload a clearer sample document.',
                          );
                          showToast(`Requested reupload for ${d.fileName}`);
                          await loadAdminData();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#160711] text-xs font-bold"
                      >
                        Request Reupload
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'products' && (
          <div className="space-y-6">
            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">
                {editingProdId ? 'Edit Loan Product' : 'Add / Configure Loan Product'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  value={prodTitle}
                  onChange={(e) => setProdTitle(e.target.value)}
                  placeholder="Product Title (e.g. Prime Flexi Loan)"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                />
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={prodLenderId}
                  onChange={(e) => setProdLenderId(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                >
                  {lenders.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.1"
                  value={prodRateMin}
                  onChange={(e) => setProdRateMin(Number(e.target.value))}
                  placeholder="Min Rate %"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs font-mono-num"
                />
                <input
                  type="number"
                  step="0.1"
                  value={prodRateMax}
                  onChange={(e) => setProdRateMax(Number(e.target.value))}
                  placeholder="Max Rate %"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs font-mono-num"
                />
                <input
                  type="number"
                  step="0.1"
                  value={prodFee}
                  onChange={(e) => setProdFee(Number(e.target.value))}
                  placeholder="Processing Fee %"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs font-mono-num"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!prodTitle.trim()) return;
                  const lender = lenders.find((l) => l.id === prodLenderId) || lenders[0];
                  await adminSaveLoanProduct(user.uid, adminMember.email, {
                    id: editingProdId || `prod_${Date.now()}`,
                    categorySlug: prodCategory,
                    lenderId: lender.id,
                    lenderName: lender.name,
                    title: prodTitle.trim(),
                    interestRateMin: prodRateMin,
                    interestRateMax: prodRateMax,
                    processingFeePct: prodFee,
                    minAmount: 50000,
                    maxAmount: prodMaxAmt,
                    minTenureMonths: 12,
                    maxTenureMonths: 60,
                    minIncome: 25000,
                    minCreditScore: 700,
                    isSampleOffer: true,
                    isActive: true,
                    features: ['Admin-configured illustrative offer'],
                  });
                  setProdTitle('');
                  setEditingProdId('');
                  await refreshCatalog();
                  await loadAdminData();
                  showToast('Loan product saved and published live.');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl btn-3d-pink text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                Save Loan Product
              </button>
            </div>

            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl divide-y divide-pink-950/80">
              {products.map((p) => (
                <div key={p.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-white">{p.title}</div>
                    <div className="text-pink-200/70">
                      {p.lenderName} · {p.interestRateMin}%–{p.interestRateMax}% · Fee:{' '}
                      {p.processingFeePct}%
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProdId(p.id);
                        setProdTitle(p.title);
                        setProdCategory(p.categorySlug);
                        setProdLenderId(p.lenderId);
                        setProdRateMin(p.interestRateMin);
                        setProdRateMax(p.interestRateMax);
                        setProdFee(p.processingFeePct);
                        setProdMaxAmt(p.maxAmount);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-pink-900/70 hover:border-[#EC4899]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminDeleteLoanProduct(user.uid, adminMember.email, p.id);
                        await refreshCatalog();
                        await loadAdminData();
                        showToast('Product deleted.');
                      }}
                      className="p-1.5 text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'lenders' && (
          <div className="space-y-6">
            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">Add Sample / Partner Lender</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  value={lenderName}
                  onChange={(e) => setLenderName(e.target.value)}
                  placeholder="Lender Name"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                />
                <input
                  type="text"
                  value={lenderCode}
                  onChange={(e) => setLenderCode(e.target.value)}
                  placeholder="Code (e.g. NOVA)"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                />
                <input
                  type="text"
                  value={lenderType}
                  onChange={(e) => setLenderType(e.target.value)}
                  placeholder="Type (e.g. Sample NBFC)"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!lenderName.trim() || !lenderCode.trim()) return;
                  await adminSaveLender(user.uid, adminMember.email, {
                    id: `lender_${Date.now()}`,
                    name: lenderName.trim(),
                    code: lenderCode.trim().toUpperCase(),
                    lenderType,
                    isSamplePartner: true,
                    rating: 4.6,
                    avgDisbursalDays: 3,
                    isActive: true,
                  });
                  setLenderName('');
                  setLenderCode('');
                  await refreshCatalog();
                  showToast('Lender saved.');
                }}
                className="px-4 py-2 rounded-xl btn-3d-pink text-white text-xs font-semibold"
              >
                Save Lender
              </button>
            </div>

            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl divide-y divide-pink-950/80">
              {lenders.map((l) => (
                <div key={l.id} className="p-4 flex justify-between text-xs">
                  <div>
                    <div className="font-semibold text-white">{l.name}</div>
                    <div className="text-pink-200/70">
                      {l.code} · {l.lenderType} · Avg {l.avgDisbursalDays} days
                    </div>
                  </div>
                  <span className="font-mono-num text-[#14B8A6]">★ {l.rating}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'eligibility' && (
          <div className="space-y-6">
            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">Configure Eligibility Business Rules</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-pink-200/70 mb-1">Max FOIR Limit (%)</label>
                  <input
                    type="number"
                    value={maxFoir}
                    onChange={(e) => setMaxFoir(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs text-pink-200/70 mb-1">
                    Min Monthly Income (₹)
                  </label>
                  <input
                    type="number"
                    value={minIncome}
                    onChange={(e) => setMinIncome(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs font-mono-num"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={demoEnabled}
                      onChange={(e) => setDemoEnabled(e.target.checked)}
                      className="accent-[#EC4899]"
                    />
                    Demo Mode Safeguards Active
                  </label>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await adminSavePlatformSettings(user.uid, adminMember.email, {
                    maxFoirPct: maxFoir,
                    minMonthlyIncome: minIncome,
                    demoModeEnabled: demoEnabled,
                  });
                  await refreshCatalog();
                  showToast('Eligibility rules updated.');
                }}
                className="px-4 py-2 rounded-xl btn-3d-pink text-white text-xs font-semibold"
              >
                Save Rules
              </button>
            </div>

            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-sm font-bold">Saved Customer Eligibility Checks</h3>
              <div className="divide-y divide-pink-950/80 text-xs">
                {eligibilityChecks.map((e) => (
                  <div key={e.id} className="py-2.5 flex justify-between">
                    <span>
                      {e.fullName} · {e.loanType} ({e.statusLabel})
                    </span>
                    <span className="font-mono-num text-[#14B8A6]">
                      Eligible: {formatINR(e.eligibleAmount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'credit' && (
          <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold">Demo Credit Score Simulation Logs</h2>
            {creditRequests.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <EmptyStateIllustration kind="queue" />
                <p className="text-sm text-pink-200/70">No credit score simulations recorded yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-pink-950/80 text-xs">
                {creditRequests.map((c) => (
                  <div key={c.id} className="py-3 flex justify-between">
                    <span className="font-mono-num">User: {c.userId}</span>
                    <span className="font-mono-num text-[#14B8A6]">
                      {c.demoScore} ({c.scoreBand})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4 max-w-xl">
            <h2 className="font-display text-lg font-bold">Send Customer Notification</h2>
            <select
              value={notifUid}
              onChange={(e) => setNotifUid(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
            >
              <option value="">Select customer...</option>
              {profiles.map((p) => (
                <option key={p.uid} value={p.uid}>
                  {p.fullName} ({p.email})
                </option>
              ))}
            </select>
            <input
              type="text"
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              placeholder="Notification Title"
              className="w-full px-3 py-2.5 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
            />
            <textarea
              rows={3}
              value={notifBody}
              onChange={(e) => setNotifBody(e.target.value)}
              placeholder="Message..."
              className="w-full px-3 py-2.5 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!notifUid || !notifTitle.trim() || !notifBody.trim()) return;
                await adminSendNotification(
                  user.uid,
                  adminMember.email,
                  notifUid,
                  notifTitle,
                  notifBody,
                  'admin_notice',
                );
                setNotifTitle('');
                setNotifBody('');
                showToast('Notification dispatched.');
              }}
              className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
            >
              Send Notification
            </button>
          </div>
        )}

        {tab === 'support' && (
          <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Customer Support Queue</h2>
            {tickets.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <EmptyStateIllustration kind="notifications" />
                <p className="text-sm text-pink-200/70">No support tickets open.</p>
              </div>
            ) : (
              <div className="divide-y divide-pink-950/80 space-y-4">
                {tickets.map((t) => (
                  <div key={t.id} className="pt-4 first:pt-0 space-y-2 text-xs">
                    <div className="flex justify-between font-semibold">
                      <span>
                        {t.subject} — {t.name} ({t.email})
                      </span>
                      <span className="text-[#14B8A6]">{t.status}</span>
                    </div>
                    <p className="text-pink-100/80">{t.message}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminReplyTicket(
                            user.uid,
                            adminMember.email,
                            t,
                            'In Progress',
                            'Our operations team is reviewing your enquiry.',
                          );
                          showToast('Marked In Progress');
                          await loadAdminData();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#EC4899] text-white font-semibold"
                      >
                        Mark In Progress
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminReplyTicket(
                            user.uid,
                            adminMember.email,
                            t,
                            'Resolved',
                            'Resolved by 1BANK Customer Support.',
                          );
                          showToast('Ticket Resolved');
                          await loadAdminData();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#14B8A6] text-[#160711] font-bold"
                      >
                        Resolve Ticket
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-6">
            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">Export Operations Reports (CSV)</h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      '1bank_applications_report.csv',
                      applications.map((a) => ({
                        referenceNumber: a.referenceNumber,
                        applicantName: a.applicantName,
                        applicantEmail: a.applicantEmail,
                        loanType: a.loanType,
                        requestedAmount: a.requestedAmount,
                        tenureMonths: a.preferredTenureMonths,
                        status: a.status,
                      })),
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
                >
                  <Download className="w-4 h-4" />
                  Export Applications CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      '1bank_users_report.csv',
                      profiles.map((p) => ({
                        uid: p.uid,
                        fullName: p.fullName,
                        email: p.email,
                        city: p.city || '',
                        status: p.status,
                      })),
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B0915] border border-pink-900/70 text-white text-xs font-semibold hover:border-[#EC4899]"
                >
                  <Download className="w-4 h-4" />
                  Export Users CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    exportCsv(
                      '1bank_audit_logs.csv',
                      auditLogs.map((l) => ({
                        action: l.action,
                        adminEmail: l.adminEmail,
                        targetCollection: l.targetCollection,
                        targetId: l.targetId,
                        details: l.details,
                      })),
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B0915] border border-pink-900/70 text-white text-xs font-semibold hover:border-[#EC4899]"
                >
                  <Download className="w-4 h-4" />
                  Export Audit Logs CSV
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'content' && (
          <div className="space-y-6">
            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-lg font-bold">Publish Financial Blog Article</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={artTitle}
                  onChange={(e) => setArtTitle(e.target.value)}
                  placeholder="Article Title"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                />
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                >
                  <option>Credit Score</option>
                  <option>Personal Finance</option>
                  <option>Loan Management</option>
                  <option>Interest Rates</option>
                  <option>Financial Planning</option>
                </select>
              </div>
              <input
                type="text"
                value={artExcerpt}
                onChange={(e) => setArtExcerpt(e.target.value)}
                placeholder="Short summary..."
                className="w-full px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
              />
              <textarea
                rows={4}
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                placeholder="Full educational article content..."
                className="w-full px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!artTitle.trim() || !artContent.trim()) return;
                  const coverByCategory: Record<string, string> = {
                    'Credit Score': GENERATED_MEDIA.insightCredit,
                    'Personal Finance': GENERATED_MEDIA.personalLoan,
                    'Loan Management': GENERATED_MEDIA.homeLoan,
                    'Interest Rates': GENERATED_MEDIA.aboutArchitecture,
                    'Financial Planning': GENERATED_MEDIA.growthBlog,
                  };
                  await adminSaveArticle(user.uid, adminMember.email, {
                    id: `art_${Date.now()}`,
                    slug: artTitle
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .slice(0, 80),
                    title: artTitle.trim(),
                    category: artCategory,
                    excerpt: artExcerpt.trim() || artContent.slice(0, 140),
                    content: artContent.trim(),
                    imageUrl: coverByCategory[artCategory] || GENERATED_MEDIA.growthBlog,
                    readTimeMinutes: 4,
                    authorName: '1BANK Editorial Desk',
                    isPublished: true,
                  });
                  setArtTitle('');
                  setArtExcerpt('');
                  setArtContent('');
                  await refreshCatalog();
                  await loadAdminData();
                  showToast('Blog article published live.');
                }}
                className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
              >
                Publish Article
              </button>
            </div>

            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-3">
              <h3 className="font-display text-sm font-bold">
                Published Blog Articles ({dbArticles.length || articles.length})
              </h3>
              <div className="divide-y divide-pink-950/80 text-xs">
                {(dbArticles.length > 0 ? dbArticles : articles).map((a) => (
                  <div key={a.id} className="py-2.5 flex justify-between">
                    <span>{a.title}</span>
                    <span className="text-[#14B8A6]">{a.category}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'roles' && (
          <div className="space-y-6">
            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4 max-w-2xl">
              <h2 className="font-display text-lg font-bold">Provision Admin / Staff Role</h2>
              <p className="text-xs text-pink-200/70">
                Only Super Admins can assign staff or admin access using the target user&apos;s
                Firebase Auth UID and verified email.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={roleUid}
                  onChange={(e) => setRoleUid(e.target.value)}
                  placeholder="Firebase User UID"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs font-mono-num"
                />
                <input
                  type="email"
                  value={roleEmail}
                  onChange={(e) => setRoleEmail(e.target.value)}
                  placeholder="Verified Email"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                />
                <input
                  type="text"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="Display Name"
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                />
                <select
                  value={roleLevel}
                  onChange={(e) =>
                    setRoleLevel(e.target.value as 'staff' | 'admin' | 'super_admin')
                  }
                  className="px-3 py-2 rounded-xl bg-[#160711] border border-pink-900/70 text-xs"
                >
                  <option value="staff">Staff</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!roleUid.trim() || !roleEmail.trim()) return;
                  await superAdminSaveAdminMember(user.uid, adminMember.email, {
                    uid: roleUid.trim(),
                    email: roleEmail.trim(),
                    name: roleName.trim() || '1BANK Staff',
                    role: roleLevel,
                    isActive: true,
                  });
                  setRoleUid('');
                  setRoleEmail('');
                  setRoleName('');
                  await loadAdminData();
                  showToast('Admin role saved.');
                }}
                className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
              >
                Grant / Update Role
              </button>
            </div>

            <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-2 text-xs">
              <h3 className="font-display text-sm font-bold mb-2">Authorized Admin Accounts</h3>
              {adminMembers.map((m) => (
                <div key={m.uid} className="py-2 flex justify-between border-b border-pink-950/80">
                  <span>
                    {m.name} ({m.email})
                  </span>
                  <span className="font-mono-num text-[#14B8A6]">{m.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="bg-[#210B1A] border border-pink-950/80 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Immutable Admin Audit Logs</h2>
            {loading ? (
              <p className="text-xs text-pink-200/70">Loading audit logs...</p>
            ) : auditLogs.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <EmptyStateIllustration kind="queue" />
                <p className="text-xs text-pink-200/70">No administrative actions recorded yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-pink-950/80 text-xs">
                {auditLogs.map((l) => (
                  <div key={l.id} className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
                    <div>
                      <span className="font-mono-num font-bold text-[#F472B6]">{l.action}</span>{' '}
                      <span className="text-pink-100/80">— {l.details}</span>
                    </div>
                    <span className="text-pink-200/70 shrink-0">{l.adminEmail}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
