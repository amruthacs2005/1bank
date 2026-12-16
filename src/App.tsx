import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { FloatingAssistant } from './components/FloatingAssistant.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LoanDetailPage } from './pages/LoanDetailPage.tsx';
import { CompareLoansPage } from './pages/CompareLoansPage.tsx';
import { CreditScorePage } from './pages/CreditScorePage.tsx';
import {
  AboutPage,
  BlogsPage,
  ContactPage,
  EligibilityPage,
  EmiCalculatorPage,
  LegalPage,
} from './pages/PublicInfoPages.tsx';
import { AuthPages } from './pages/AuthPages.tsx';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage.tsx';
import { AdminLoginPage } from './pages/AdminLoginPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';

function AppShell() {
  const { user } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/',
  );
  const [appPrefill, setAppPrefill] = useState<{
    loanType?: string;
    amount?: number;
    tenure?: number;
    productId?: string;
  } | null>(null);

  useEffect(() => {
    const onPop = () => setCurrentPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleStartApplication = useCallback(
    (loanType?: string, amount?: number, tenure?: number, productId?: string) => {
      setAppPrefill({ loanType, amount, tenure, productId });
      if (user && user.emailVerified) {
        navigate('/dashboard/apply');
      } else {
        navigate('/login');
      }
    },
    [user, navigate],
  );

  const isAdminRoute = currentPath.startsWith('/admin');

  const renderPage = () => {
    if (currentPath === '/admin/login') {
      return <AdminLoginPage navigate={navigate} />;
    }
    if (currentPath === '/admin/dashboard' || currentPath === '/admin') {
      return <AdminDashboardPage navigate={navigate} />;
    }
    if (currentPath === '/' || currentPath === '') {
      return <HomePage navigate={navigate} onStartApplication={handleStartApplication} />;
    }
    if (currentPath === '/about') {
      return <AboutPage navigate={navigate} />;
    }
    if (currentPath.startsWith('/loans/')) {
      const slug = currentPath.replace('/loans/', '').split('/')[0];
      return (
        <LoanDetailPage
          slug={slug}
          navigate={navigate}
          onStartApplication={handleStartApplication}
        />
      );
    }
    if (currentPath === '/compare') {
      return <CompareLoansPage onStartApplication={handleStartApplication} />;
    }
    if (currentPath === '/credit-score') {
      return <CreditScorePage navigate={navigate} />;
    }
    if (currentPath === '/emi-calculator') {
      return <EmiCalculatorPage onStartApplication={handleStartApplication} />;
    }
    if (currentPath === '/eligibility') {
      return <EligibilityPage onStartApplication={handleStartApplication} />;
    }
    if (currentPath === '/blogs' || currentPath === '/insights') {
      return <BlogsPage navigate={navigate} />;
    }
    if (currentPath === '/contact') {
      return <ContactPage navigate={navigate} />;
    }
    if (currentPath === '/privacy') {
      return <LegalPage mode="privacy" />;
    }
    if (currentPath === '/terms') {
      return <LegalPage mode="terms" />;
    }
    if (currentPath === '/login') {
      return <AuthPages mode="login" navigate={navigate} />;
    }
    if (currentPath === '/register') {
      return <AuthPages mode="register" navigate={navigate} />;
    }
    if (currentPath === '/forgot-password' || currentPath === '/reset-password') {
      return <AuthPages mode="forgot-password" navigate={navigate} />;
    }
    if (currentPath === '/dashboard/apply') {
      return (
        <CustomerDashboardPage
          initialTab="apply"
          prefill={appPrefill}
          navigate={navigate}
        />
      );
    }
    if (currentPath.startsWith('/dashboard')) {
      return (
        <CustomerDashboardPage
          initialTab="overview"
          prefill={appPrefill}
          navigate={navigate}
        />
      );
    }
    return <HomePage navigate={navigate} onStartApplication={handleStartApplication} />;
  };

  if (isAdminRoute) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPath}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF7FA] dark:bg-[#160711] text-[#2A0D1E] dark:text-[#FFF5F8]">
      <Navbar currentPath={currentPath} navigate={navigate} />
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </div>
      <Footer navigate={navigate} />
      <FloatingAssistant />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
