import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, Globe, Share2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { useAuth } from '../context/AuthContext.tsx';

export const Footer: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { categories } = useAuth();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="relative bg-gradient-to-b from-[#FFEAF2] to-[#FCE0EC] dark:from-[#160711] dark:to-[#0E040A] text-[#643B52] dark:text-pink-100/80 border-t border-rose-200 dark:border-pink-900/60 overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-px pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(236, 72, 153, 0.7) 35%, rgba(20, 184, 166, 0.6) 65%, transparent 100%)',
        }}
      />
      <div
        className="absolute -top-32 right-0 w-96 h-96 rounded-full pointer-events-none opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #F9A8D4 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        {/* Newsletter & Brand Strip */}
        <div className="rounded-3xl bg-white/85 dark:bg-[#210B1A]/90 backdrop-blur-xl border border-rose-200/90 dark:border-pink-800/70 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center card-3d">
          <div className="lg:col-span-6 space-y-1.5">
            <div className="text-xs font-semibold text-[#BE185D] dark:text-[#F472B6]">
              1BANK Financial Briefing
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#2A0D1E] dark:text-white">
              Smarter Rate Updates & Credit Insights
            </h3>
            <p className="text-xs sm:text-sm text-[#643B52] dark:text-pink-200/70">
              Monthly guides on reducing-balance EMIs, interest rate movements, and credit health.
            </p>
          </div>
          <div className="lg:col-span-6">
            {subscribed ? (
              <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-sm text-teal-700 dark:text-teal-300 font-medium">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Subscribed to 1BANK monthly insights. You can opt out anytime.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2" noValidate>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-[#DB2777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) setNewsletterError('');
                      }}
                      placeholder="Enter your email address"
                      aria-label="Email address for 1BANK newsletter"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FFF7FA] dark:bg-[#160711] border border-rose-200 dark:border-pink-800 focus:border-[#EC4899] text-sm text-[#2A0D1E] dark:text-white placeholder:text-rose-400/80 focus:outline-none transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold whitespace-nowrap shrink-0"
                  >
                    Subscribe
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                {newsletterError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{newsletterError}</p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <BrandLogo />
            <p className="text-sm text-[#643B52] dark:text-pink-100/75 leading-relaxed">
              Banking Made Smarter. Borrowing Made Simpler. A transparent digital lending
              marketplace built to help borrowers compare illustrative credit options and manage
              applications securely.
            </p>
            <div className="text-xs text-[#7D4E68] dark:text-pink-200/60">
              Marketplace Disclosure: 1BANK is a digital financial marketplace and loan comparison
              platform, not an RBI-licensed bank or direct lender.
            </div>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'About 1BANK Portal', icon: <Globe className="w-4 h-4" />, path: '/about' },
                { label: '1BANK Support Mail', icon: <Mail className="w-4 h-4" />, path: '/contact' },
                { label: 'Read 1BANK Blogs', icon: <Share2 className="w-4 h-4" />, path: '/blogs' },
              ].map((soc) => (
                <button
                  key={soc.label}
                  type="button"
                  aria-label={soc.label}
                  onClick={() => navigate(soc.path)}
                  className="w-9 h-9 rounded-xl bg-white/85 dark:bg-[#210B1A] hover:bg-[#EC4899] border border-rose-200 dark:border-pink-800 flex items-center justify-center text-[#BE185D] dark:text-[#F9A8D4] hover:text-white transition-colors shadow-sm"
                >
                  {soc.icon}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#2A0D1E] dark:text-white mb-4">
              Loan Products
            </h4>
            <ul className="space-y-2.5 text-sm">
              {categories.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <button
                    type="button"
                    onClick={() => navigate(`/loans/${c.slug}`)}
                    className="text-[#643B52] dark:text-pink-100/75 hover:text-[#BE185D] dark:hover:text-white transition-colors text-left"
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#2A0D1E] dark:text-white mb-4">
              Tools & Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'About 1BANK', path: '/about' },
                { label: '1BANK Blogs', path: '/blogs' },
                { label: 'EMI Calculators', path: '/emi-calculator' },
                { label: 'Eligibility Checker', path: '/eligibility' },
                { label: 'Compare Loan Offers', path: '/compare' },
                { label: 'Credit Score Guide', path: '/credit-score' },
                { label: 'Customer Support', path: '/contact' },
              ].map((lnk) => (
                <li key={lnk.path}>
                  <button
                    type="button"
                    onClick={() => navigate(lnk.path)}
                    className="text-[#643B52] dark:text-pink-100/75 hover:text-[#BE185D] dark:hover:text-white transition-colors"
                  >
                    {lnk.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-semibold text-[#2A0D1E] dark:text-white mb-4">
              Legal & Portals
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="text-[#643B52] dark:text-pink-100/75 hover:text-[#BE185D] dark:hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/terms')}
                  className="text-[#643B52] dark:text-pink-100/75 hover:text-[#BE185D] dark:hover:text-white transition-colors"
                >
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-[#643B52] dark:text-pink-100/75 hover:text-[#BE185D] dark:hover:text-white transition-colors"
                >
                  Customer Login
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="text-[#643B52] dark:text-pink-100/75 hover:text-[#BE185D] dark:hover:text-white transition-colors"
                >
                  Create Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/admin/login')}
                  className="text-[#BE185D] dark:text-[#F472B6] font-medium hover:underline transition-colors"
                >
                  Admin Operations Portal
                </button>
              </li>
            </ul>
            <div className="mt-6 pt-5 border-t border-rose-200/80 dark:border-pink-900 text-xs text-[#643B52] dark:text-pink-200/70 space-y-1">
              <div>Support: support@1bank.in</div>
              <div>Bengaluru · Digital Operations</div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-rose-200/80 dark:border-pink-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#643B52] dark:text-pink-200/70">
          <p>
            © {new Date().getFullYear()} 1BANK Marketplace Technologies. Illustrative demo rates &
            sample lender figures are shown for evaluation until partner integrations are live.
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="hover:text-[#2A0D1E] dark:hover:text-white transition-colors"
            >
              Privacy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigate('/terms')}
              className="hover:text-[#2A0D1E] dark:hover:text-white transition-colors"
            >
              Terms
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="hover:text-[#2A0D1E] dark:hover:text-white transition-colors"
            >
              Disclaimer
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
