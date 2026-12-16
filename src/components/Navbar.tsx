import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X, Sun, Moon, ShieldCheck, ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { LoanCategoryIllustration } from './FintechIllustrations.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface NavbarProps {
  currentPath: string;
  navigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, navigate }) => {
  const { user, isAdmin, categories, theme, toggleTheme } = useAuth();
  const [loansOpen, setLoansOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setLoansOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNav = (path: string) => {
    setLoansOpen(false);
    setMobileOpen(false);
    navigate(path);
  };

  const navItemsAfterLoans = [
    {
      label: 'Blogs',
      path: '/blogs',
      active: currentPath === '/blogs' || currentPath === '/insights',
    },
    { label: 'Compare', path: '/compare', active: currentPath === '/compare' },
    { label: 'EMI Calculator', path: '/emi-calculator', active: currentPath === '/emi-calculator' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-2xl bg-[#FFF7FA]/88 dark:bg-[#160711]/88 border-b border-rose-200/80 dark:border-pink-900/60 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] rounded-lg shrink-0"
          aria-label="1BANK Home"
        >
          <BrandLogo />
        </button>

        {/* Zone 2: Concise single-line nav links (About in 2nd position) */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#643B52] dark:text-pink-100/80">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#BE185D] dark:hover:text-white ${
              currentPath === '/' ? 'text-[#BE185D] dark:text-[#F472B6] font-semibold' : ''
            }`}
          >
            Home
            {currentPath === '/' && (
              <motion.span
                layoutId="nav-active-bar"
                className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#F472B6] to-[#BE185D]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('/about')}
            className={`relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#BE185D] dark:hover:text-white ${
              currentPath === '/about' ? 'text-[#BE185D] dark:text-[#F472B6] font-semibold' : ''
            }`}
          >
            About
            {currentPath === '/about' && (
              <motion.span
                layoutId="nav-active-bar"
                className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#F472B6] to-[#BE185D]"
              />
            )}
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setLoansOpen((v) => !v)}
              aria-expanded={loansOpen}
              className={`relative py-2 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#BE185D] dark:hover:text-white ${
                currentPath.startsWith('/loans') ? 'text-[#BE185D] dark:text-[#F472B6] font-semibold' : ''
              }`}
            >
              Loans
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${loansOpen ? 'rotate-180' : ''}`}
              />
              {currentPath.startsWith('/loans') && (
                <motion.span
                  layoutId="nav-active-bar"
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#F472B6] to-[#BE185D]"
                />
              )}
            </button>

            <AnimatePresence>
              {loansOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-0 mt-3 w-[540px] rounded-2xl bg-white dark:bg-[#210B1A] border border-rose-200 dark:border-pink-800/70 shadow-2xl shadow-pink-500/15 p-4 z-50"
                >
                  <div className="grid grid-cols-2 gap-2">
                    {categories
                      .filter((c) => c.isActive)
                      .map((cat) => (
                        <button
                          key={cat.slug}
                          type="button"
                          onClick={() => handleNav(`/loans/${cat.slug}`)}
                          className="flex items-center gap-3 text-left p-2.5 rounded-xl hover:bg-[#FFF7FA] dark:hover:bg-[#2D1125] transition-colors group"
                        >
                          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-[#160711] border border-rose-100 dark:border-pink-900/60 flex items-center justify-center shrink-0">
                            <LoanCategoryIllustration slug={cat.slug} className="w-8 h-7" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#2A0D1E] dark:text-white group-hover:text-[#BE185D] truncate">
                              {cat.name}
                            </div>
                            <div className="text-xs text-[#643B52] dark:text-pink-200/70 tabular-nums">
                              From {cat.indicativeRateMin}% p.a.
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-rose-100 dark:border-pink-900/60 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => handleNav('/credit-score')}
                      className="font-medium text-[#643B52] dark:text-pink-200/80 hover:text-[#BE185D] dark:hover:text-[#F472B6]"
                    >
                      Credit Score Simulator
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNav('/eligibility')}
                      className="inline-flex items-center gap-1 font-semibold text-[#BE185D] dark:text-[#F472B6] hover:underline"
                    >
                      Check Eligibility <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {navItemsAfterLoans.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleNav(item.path)}
              className={`relative py-2 whitespace-nowrap shrink-0 transition-colors hover:text-[#BE185D] dark:hover:text-white ${
                item.active ? 'text-[#BE185D] dark:text-[#F472B6] font-semibold' : ''
              }`}
            >
              {item.label}
              {item.active && (
                <motion.span
                  layoutId="nav-active-bar"
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#F472B6] to-[#BE185D]"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Account + Primary CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="p-2 rounded-xl text-[#643B52] hover:text-[#BE185D] dark:text-pink-200 dark:hover:text-white hover:bg-rose-100/80 dark:hover:bg-pink-900/40 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => handleNav('/dashboard')}
              className="px-3.5 py-2 text-sm font-semibold text-[#2A0D1E] dark:text-white hover:text-[#BE185D] transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('/login')}
                className="px-3 py-2 text-sm font-semibold text-[#2A0D1E] dark:text-white hover:text-[#BE185D] transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('/register')}
                className="px-3.5 py-2 text-sm font-semibold text-[#BE185D] dark:text-[#F9A8D4] border border-rose-300 dark:border-pink-700 hover:bg-rose-50 dark:hover:bg-pink-900/40 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Register
              </button>
            </>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => handleNav('/admin/dashboard')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2A0D1E] bg-[#FBCFE8] rounded-xl whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#BE185D]" />
              Admin
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav(user ? '/dashboard/apply' : '/register')}
            className="px-4 py-2 text-sm font-semibold text-white btn-3d-pink rounded-xl whitespace-nowrap shrink-0"
          >
            Apply Now
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="p-2.5 rounded-xl text-[#643B52] dark:text-pink-200"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="p-2.5 rounded-xl text-[#2A0D1E] dark:text-white border border-rose-200 dark:border-pink-800 bg-white/75 dark:bg-[#210B1A]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden border-t border-rose-200 dark:border-pink-900 bg-white dark:bg-[#210B1A] px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto"
          >
            <div className="grid grid-cols-2 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleNav(`/loans/${cat.slug}`)}
                  className="flex items-center gap-2 text-left p-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] text-xs font-semibold text-[#2A0D1E] dark:text-white"
                >
                  <LoanCategoryIllustration slug={cat.slug} className="w-7 h-6 shrink-0" />
                  <span className="truncate">{cat.name}</span>
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-rose-100 dark:border-pink-900 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleNav('/')}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#2A0D1E] dark:text-pink-100"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNav('/about')}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#2A0D1E] dark:text-pink-100"
              >
                About
              </button>
              <button
                type="button"
                onClick={() => handleNav('/blogs')}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#2A0D1E] dark:text-pink-100"
              >
                Blogs
              </button>
              <button
                type="button"
                onClick={() => handleNav('/compare')}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#2A0D1E] dark:text-pink-100"
              >
                Compare Loans
              </button>
              <button
                type="button"
                onClick={() => handleNav('/credit-score')}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#2A0D1E] dark:text-pink-100"
              >
                Credit Score
              </button>
              <button
                type="button"
                onClick={() => handleNav('/emi-calculator')}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#2A0D1E] dark:text-pink-100"
              >
                EMI Calculator
              </button>
              <button
                type="button"
                onClick={() => handleNav('/eligibility')}
                className="px-3 py-2 rounded-lg text-sm font-medium text-[#2A0D1E] dark:text-pink-100"
              >
                Eligibility
              </button>
            </div>
            <div className="pt-2 flex gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={() => handleNav('/dashboard')}
                  className="flex-1 py-2.5 rounded-xl border border-rose-200 dark:border-pink-800 text-sm font-semibold text-[#2A0D1E] dark:text-white"
                >
                  Dashboard
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleNav('/login')}
                    className="flex-1 py-2.5 rounded-xl border border-rose-200 dark:border-pink-800 text-sm font-semibold text-[#2A0D1E] dark:text-white"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('/register')}
                    className="flex-1 py-2.5 rounded-xl border border-rose-400/50 text-sm font-semibold text-[#BE185D] dark:text-[#F9A8D4]"
                  >
                    Register
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => handleNav(user ? '/dashboard/apply' : '/register')}
                className="flex-1 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
              >
                Apply Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
