import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Mail,
  MapPin,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { EmiCalculatorWidget } from '../components/EmiCalculatorWidget.tsx';
import { EligibilityCheckerWidget } from '../components/EligibilityCheckerWidget.tsx';
import {
  GENERATED_MEDIA,
  ResilientImage,
  WhyChooseIllustration,
} from '../components/FintechIllustrations.tsx';
import { RevealSection, StaggerItem, Tilt3DCard } from '../components/MotionPrimitives.tsx';
import { createSupportTicket } from '../lib/firebase.ts';
import type { FinancialArticle } from '../types/bank.ts';

export const EmiCalculatorPage: React.FC<{
  onStartApplication: (loanType?: string, amount?: number, tenure?: number) => void;
}> = ({ onStartApplication }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <RevealSection className="max-w-2xl space-y-2">
      <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
        Interactive Financial Tool
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A0D1E] dark:text-white">
        Reducing-Balance EMI Calculator
      </h1>
      <p className="text-sm text-[#643B52] dark:text-pink-100/75">
        Adjust principal, interest rate, and tenure to explore your monthly EMI and full month-by-month
        amortization schedule.
      </p>
    </RevealSection>
    <EmiCalculatorWidget
      onApplyClick={(amount, tenure) => onStartApplication('personal-loan', amount, tenure)}
    />
  </div>
);

export const EligibilityPage: React.FC<{
  onStartApplication: (loanType?: string, amount?: number, tenure?: number) => void;
}> = ({ onStartApplication }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <RevealSection className="max-w-2xl space-y-2">
      <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
        Preliminary Borrowing Capacity
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A0D1E] dark:text-white">
        Discover What You May Qualify For.
      </h1>
      <p className="text-sm text-[#643B52] dark:text-pink-100/75">
        Calculates an indicative borrowing range using configurable FOIR rules. Not a lender
        sanction or bureau inquiry.
      </p>
    </RevealSection>
    <EligibilityCheckerWidget
      onProceedApply={(loanType, amount, tenure) => onStartApplication(loanType, amount, tenure)}
    />
  </div>
);

export const BlogsPage: React.FC<{ navigate?: (path: string) => void }> = ({ navigate }) => {
  const { articles } = useAuth();
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<FinancialArticle | null>(null);

  const categories = [
    'All',
    'Credit Score',
    'Financial Planning',
    'Interest Rates',
    'Loan Management',
    'Personal Finance',
  ];

  const published = useMemo(() => articles.filter((a) => a.isPublished), [articles]);
  const featuredArticle = published[0] || null;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return published.filter((a) => {
      const catMatch = category === 'All' || a.category === category;
      const textMatch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [published, category, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Editorial Header */}
      <RevealSection className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
            1BANK Journal & Borrowing Guides
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#2A0D1E] dark:text-white tracking-tight text-balance">
            Financial Blogs & Smart Credit Guides
          </h1>
          <p className="text-sm sm:text-base text-[#643B52] dark:text-pink-100/75 leading-relaxed">
            Practical, number-backed guides on reducing-balance EMIs, credit health, FOIR planning,
            and structured borrowing decisions.
          </p>
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 text-[#DB2777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles, FOIR, EV loans..."
            aria-label="Search blog articles"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 text-sm text-[#2A0D1E] dark:text-white placeholder:text-rose-400/70 focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
          />
        </div>
      </RevealSection>

      {/* Featured Blog Hero */}
      {featuredArticle && category === 'All' && !searchQuery && (
        <Tilt3DCard
          maxTilt={4}
          onClick={() => setActiveArticle(featuredArticle)}
          className="group cursor-pointer rounded-3xl overflow-hidden bg-gradient-to-br from-[#FFEBF2] via-[#FFF7FA] to-[#FCE0EC] dark:from-[#210B1A] dark:via-[#290E21] dark:to-[#3A122E] border border-rose-200/90 dark:border-pink-800/70 grid grid-cols-1 lg:grid-cols-12 card-3d"
        >
          <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto overflow-hidden bg-rose-50 dark:bg-[#160711]">
            <ResilientImage
              src={featuredArticle.imageUrl || GENERATED_MEDIA.growthBlog}
              alt={featuredArticle.title}
              fallbackTitle={featuredArticle.category}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
                Featured Editorial · {featuredArticle.category} · {featuredArticle.readTimeMinutes}{' '}
                min read
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D] transition-colors leading-tight">
                {featuredArticle.title}
              </h2>
              <p className="text-sm text-[#643B52] dark:text-pink-100/80 leading-relaxed">
                {featuredArticle.excerpt}
              </p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-rose-200/80 dark:border-pink-900/60">
              <span className="text-xs text-[#643B52] dark:text-pink-200/70 font-medium">
                By {featuredArticle.authorName}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BE185D] dark:text-[#F472B6]">
                Read Full Blog <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </Tilt3DCard>
      )}

      {/* Animated Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => {
          const isSelected = category === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`relative px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                isSelected
                  ? 'text-white'
                  : 'bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 text-[#643B52] dark:text-pink-100/80 hover:border-[#EC4899]'
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="blog-cat-pill"
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-xl btn-3d-pink -z-0"
                />
              )}
              <span className="relative z-10">{c}</span>
            </button>
          );
        })}
      </div>

      {/* Blog Articles Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-3xl p-12 text-center space-y-3 card-3d">
          <BookOpen className="w-8 h-8 text-[#EC4899] mx-auto" />
          <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
            No matching blog guides
          </h2>
          <p className="text-sm text-[#643B52] dark:text-pink-200/70">
            Try clearing your search query or selecting All categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((art, idx) => (
            <StaggerItem key={art.id} index={idx}>
              <Tilt3DCard
                maxTilt={5}
                onClick={() => setActiveArticle(art)}
                className="group cursor-pointer bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 hover:border-[#EC4899] rounded-2xl overflow-hidden flex flex-col justify-between card-3d h-full"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-rose-50 dark:bg-[#160711]">
                    <ResilientImage
                      src={art.imageUrl || GENERATED_MEDIA.growthBlog}
                      alt={art.title}
                      fallbackTitle={art.category}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 space-y-2.5">
                    <div className="text-xs text-[#643B52] dark:text-pink-200/70">
                      {art.category} · {art.readTimeMinutes} min read
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D] transition-colors leading-snug">
                      {art.title}
                    </h2>
                    <p className="text-sm text-[#643B52] dark:text-pink-100/75 line-clamp-3">
                      {art.excerpt}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-5 pt-3 border-t border-rose-100 dark:border-pink-900/50 flex items-center justify-between text-xs">
                  <span className="text-[#643B52] dark:text-pink-200/70">{art.authorName}</span>
                  <span className="font-semibold text-[#BE185D] dark:text-[#F472B6] inline-flex items-center gap-1">
                    Read Post <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Tilt3DCard>
            </StaggerItem>
          ))}
        </div>
      )}

      {navigate && (
        <div className="rounded-3xl bg-gradient-to-r from-[#FFEBF2] to-[#FCE0EC] dark:from-[#210B1A] dark:to-[#2D1125] border border-rose-200/80 dark:border-pink-800/70 p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-3d">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              Put Concepts Into Action
            </div>
            <div className="font-display text-xl font-bold text-[#2A0D1E] dark:text-white">
              Ready to model your own monthly EMI or eligibility?
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/emi-calculator')}
              className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold whitespace-nowrap"
            >
              Open EMI Calculator
            </button>
            <button
              type="button"
              onClick={() => navigate('/eligibility')}
              className="px-5 py-2.5 rounded-xl bg-white dark:bg-[#160711] border border-rose-200 dark:border-pink-800 text-xs font-semibold text-[#2A0D1E] dark:text-white whitespace-nowrap"
            >
              Check Eligibility
            </button>
          </div>
        </div>
      )}

      {/* Full-Screen Blog Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-50 bg-[#160711]/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800 rounded-3xl overflow-hidden max-h-[88vh] flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 dark:border-pink-900">
                <div className="text-xs font-medium text-[#643B52] dark:text-pink-200/80">
                  {activeArticle.category} · {activeArticle.readTimeMinutes} min read ·{' '}
                  {activeArticle.authorName}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Close blog article"
                  className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-pink-900/40"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="overflow-y-auto">
                <div className="aspect-[16/9] w-full overflow-hidden bg-rose-50 dark:bg-[#160711]">
                  <ResilientImage
                    src={activeArticle.imageUrl || GENERATED_MEDIA.growthBlog}
                    alt={activeArticle.title}
                    fallbackTitle={activeArticle.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 space-y-4">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2A0D1E] dark:text-white leading-snug">
                    {activeArticle.title}
                  </h2>
                  <p className="text-sm font-medium text-[#BE185D] dark:text-[#F472B6]">
                    {activeArticle.excerpt}
                  </p>
                  <p className="text-sm sm:text-base text-[#643B52] dark:text-pink-100/85 leading-relaxed whitespace-pre-line">
                    {activeArticle.content}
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

export const InsightsPage = BlogsPage;

export const AboutPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
    {/* 2nd Page Hero Showcase */}
    <RevealSection className="bg-gradient-to-br from-[#FFEBF2] via-[#FFF7FA] to-[#FCE0EC] dark:from-[#210B1A] dark:via-[#290E21] dark:to-[#3A122E] text-[#2A0D1E] dark:text-white rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border border-rose-200 dark:border-pink-800/70 card-3d">
      <div className="lg:col-span-6 space-y-5">
        <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
          About 1BANK · Next-Generation Lending Marketplace
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
          Banking Made Smarter. Borrowing Made Simpler.
        </h1>
        <p className="text-sm sm:text-base text-[#643B52] dark:text-pink-100/80 leading-relaxed">
          1BANK is built to replace opaque loan paperwork and guesswork with transparent
          reducing-balance math, preliminary FOIR eligibility modeling, and clear side-by-side
          product comparisons across India.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => navigate('/compare')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold"
          >
            Compare Loan Offers
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/blogs')}
            className="px-6 py-3 rounded-xl bg-white dark:bg-[#160711] border border-rose-200 dark:border-pink-800 text-[#2A0D1E] dark:text-white text-sm font-semibold hover:border-[#EC4899] transition-colors"
          >
            Read 1BANK Blogs
          </button>
        </div>
      </div>

      <div className="lg:col-span-6">
        <Tilt3DCard
          maxTilt={6}
          className="rounded-3xl overflow-hidden border border-white/70 dark:border-pink-700/50 shadow-2xl shadow-pink-500/15"
        >
          <ResilientImage
            src={GENERATED_MEDIA.aboutArchitecture}
            alt="1BANK modern blush architectural headquarters atrium"
            fallbackTitle="1BANK Architecture"
            className="w-full aspect-[4/3] object-cover"
          />
        </Tilt3DCard>
      </div>
    </RevealSection>

    {/* Architectural Pillars */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[
        {
          variant: 'compare' as const,
          title: 'Transparent Product Discovery',
          desc: 'Evaluate 8 core credit categories—from Personal and Home loans to Gold and EV Auto financing—with honest APR and fee disclosures.',
        },
        {
          variant: 'rates' as const,
          title: 'Open Amortization & FOIR Math',
          desc: 'Inspect month-by-month reducing-balance schedules and Fixed Obligation to Income limits before sharing documents.',
        },
        {
          variant: 'security' as const,
          title: 'Role-Isolated Security',
          desc: 'Customer portals, document metadata, and administrative audit logs are separated by server-enforced database rules.',
        },
      ].map((pillar, i) => (
        <StaggerItem key={pillar.title} index={i}>
          <Tilt3DCard
            maxTilt={5}
            className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-4 card-3d h-full"
          >
            <div className="p-2.5 rounded-2xl bg-[#FFF7FA] dark:bg-[#160711] border border-rose-200/70 dark:border-pink-900 inline-flex">
              <WhyChooseIllustration variant={pillar.variant} />
            </div>
            <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
              {pillar.title}
            </h2>
            <p className="text-sm text-[#643B52] dark:text-pink-100/75 leading-relaxed">
              {pillar.desc}
            </p>
          </Tilt3DCard>
        </StaggerItem>
      ))}
    </div>

    {/* Visual Story + Marketplace Clarity */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-rose-200/80 dark:border-pink-900/70 card-3d bg-white dark:bg-[#210B1A]">
        <ResilientImage
          src={GENERATED_MEDIA.growthBlog}
          alt="1BANK editorial financial ledger and compass"
          className="w-full h-full min-h-[260px] object-cover"
        />
      </div>
      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-3 card-3d">
          <Shield className="w-6 h-6 text-[#EC4899]" />
          <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
            Marketplace Clarity
          </h2>
          <p className="text-sm text-[#643B52] dark:text-pink-100/75 leading-relaxed">
            1BANK acts strictly as a comparison and application-facilitation marketplace, not an
            RBI-regulated bank or direct NBFC lender. Sample lender offers and rates are clearly
            marked as illustrative until verified lender APIs are connected.
          </p>
        </div>
        <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-2xl p-6 space-y-3 card-3d">
          <CheckCircle2 className="w-6 h-6 text-[#14B8A6]" />
          <h2 className="font-display text-lg font-bold text-[#2A0D1E] dark:text-white">
            Privacy & Security First
          </h2>
          <p className="text-sm text-[#643B52] dark:text-pink-100/75 leading-relaxed">
            Customer profiles, loan applications, and verification documents are protected by
            server-enforced role isolation rules. Preview mode operates strictly with demo-safe
            data.
          </p>
        </div>
        <div className="sm:col-span-2 bg-gradient-to-r from-[#DB2777] to-[#BE185D] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 card-3d">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-100">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Zero Credit Bureau Impact</span>
            </div>
            <div className="font-display text-lg font-bold">
              Estimate your borrowing power before submitting an application
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/eligibility')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#BE185D] text-xs font-bold whitespace-nowrap shrink-0 hover:bg-rose-50 transition-colors"
          >
            <TrendingUp className="w-4 h-4" />
            Check Eligibility
          </button>
        </div>
      </div>
    </div>
  </div>
);

export const ContactPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { user, profile } = useAuth();
  const [name, setName] = useState(profile?.fullName || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('General Enquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user || !user.emailVerified) {
      setError('Please sign in with a verified account to submit a tracked support ticket.');
      return;
    }
    setSubmitting(true);
    try {
      await createSupportTicket(user.uid, {
        name: name || profile?.fullName || 'Customer',
        email: email || user.email || '',
        subject,
        category,
        message,
      });
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
            Customer Support
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#2A0D1E] dark:text-white mt-1">
            Contact 1BANK Support
          </h1>
          <p className="text-sm text-[#643B52] dark:text-pink-100/75 mt-2">
            Have questions about an application, eligibility estimate, or document verification?
          </p>
        </div>

        <div className="space-y-4 text-sm text-[#643B52] dark:text-pink-100/80">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#EC4899]" />
            <span>support@1bank.in</span>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#EC4899]" />
            <span>Bengaluru, Karnataka, India (Digital Operations)</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-3xl p-6 sm:p-8 card-3d">
        {submitted ? (
          <div className="space-y-4 text-center py-6">
            <CheckCircle2 className="w-10 h-10 text-[#14B8A6] mx-auto" />
            <h2 className="font-display text-xl font-bold">Support Ticket Created</h2>
            <p className="text-sm text-[#643B52] dark:text-pink-100/75">
              Your enquiry has been logged in your Customer Portal under Support.
            </p>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
            >
              View in Dashboard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                >
                  <option>General Enquiry</option>
                  <option>Application Status</option>
                  <option>Document Verification</option>
                  <option>Technical Issue</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-rose-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold"
            >
              {submitting ? 'Sending...' : 'Submit Support Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{ mode: 'privacy' | 'terms' }> = ({ mode }) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
    <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
      Legal & Indian Fintech Disclosures
    </div>
    <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2A0D1E] dark:text-white">
      {mode === 'privacy'
        ? 'Privacy Policy & Data Protection Notice'
        : 'Terms, Conditions & Marketplace Disclaimer'}
    </h1>
    <div className="bg-white dark:bg-[#210B1A] border border-rose-200/80 dark:border-pink-900/70 rounded-3xl p-8 space-y-5 text-sm text-[#643B52] dark:text-pink-100/80 leading-relaxed card-3d">
      {mode === 'privacy' ? (
        <>
          <p>
            1BANK collects only the profile and application details you explicitly submit while
            evaluating loans or preparing applications. Access to your profile, application history,
            and uploaded document records is isolated to your authenticated UID and authorized
            1BANK operations personnel.
          </p>
          <p>
            <strong>Demo Environment Notice:</strong> Do not enter real Aadhaar numbers, PAN
            credentials, or live bank account details in this demonstration environment. Sample
            document uploads store metadata only and are never exposed via public URLs.
          </p>
          <p>
            <strong>Consent Management:</strong> By submitting a loan application or eligibility
            check, you consent to 1BANK processing your declared inputs to display illustrative
            product matches and track workflow status.
          </p>
        </>
      ) : (
        <>
          <p>
            <strong>Marketplace Role Disclosure:</strong> 1BANK operates strictly as a digital
            loan discovery, comparison, and educational platform. 1BANK is not an RBI-regulated
            bank, NBFC, or direct lender and does not issue credit sanctions or disburse funds.
          </p>
          <p>
            <strong>Illustrative Figures:</strong> Interest rates, processing fees, sample partner
            offers, and eligibility outputs are illustrative estimates based on standard
            reducing-balance and FOIR formulas. Live credit bureau pulls, Aadhaar/PAN e-KYC, and
            lender disbursements are simulated in demo mode unless authorized partner APIs are
            integrated.
          </p>
          <p>
            <strong>Auditability & Security:</strong> Administrative status updates, product edits,
            and verification decisions are logged in immutable audit trails.
          </p>
        </>
      )}
    </div>
  </div>
);
