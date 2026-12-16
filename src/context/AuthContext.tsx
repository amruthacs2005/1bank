import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
  ensureUserProfileAndRole,
  checkAdminMembership,
  fetchLiveCatalogOverrides,
} from '../lib/firebase.ts';
import type {
  AdminMember,
  FinancialArticle,
  LenderPartner,
  LoanCategory,
  LoanProduct,
  PlatformSettings,
  UserProfile,
} from '../types/bank.ts';
import {
  DEFAULT_FINANCIAL_ARTICLES,
  DEFAULT_LENDERS,
  DEFAULT_LOAN_CATEGORIES,
  DEFAULT_LOAN_PRODUCTS,
} from '../data/catalog.ts';

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  adminMember: AdminMember | null;
  isAdmin: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  categories: LoanCategory[];
  lenders: LenderPartner[];
  products: LoanProduct[];
  articles: FinancialArticle[];
  platformSettings: PlatformSettings;
  refreshCatalog: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  loginWithGoogle: () => Promise<User>;
  loginWithEmail: (email: string, password: string) => Promise<User>;
  registerWithEmail: (
    fullName: string,
    email: string,
    mobile: string,
    password: string,
  ) => Promise<User>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [adminMember, setAdminMember] = useState<AdminMember | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });

  const [categories, setCategories] = useState<LoanCategory[]>(DEFAULT_LOAN_CATEGORIES);
  const [lenders, setLenders] = useState<LenderPartner[]>(DEFAULT_LENDERS);
  const [products, setProducts] = useState<LoanProduct[]>(DEFAULT_LOAN_PRODUCTS);
  const [articles, setArticles] = useState<FinancialArticle[]>(DEFAULT_FINANCIAL_ARTICLES);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>({
    maxFoirPct: 55,
    minMonthlyIncome: 18000,
    demoModeEnabled: true,
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const overrides = await fetchLiveCatalogOverrides();
      if (overrides.categories.length > 0) {
        const merged = new Map(DEFAULT_LOAN_CATEGORIES.map((c) => [c.id, c]));
        overrides.categories.forEach((c) => merged.set(c.id, { ...merged.get(c.id), ...c }));
        setCategories(Array.from(merged.values()).sort((a, b) => a.sortOrder - b.sortOrder));
      }
      if (overrides.lenders.length > 0) {
        const merged = new Map(DEFAULT_LENDERS.map((l) => [l.id, l]));
        overrides.lenders.forEach((l) => merged.set(l.id, l));
        setLenders(Array.from(merged.values()));
      }
      if (overrides.products.length > 0) {
        const merged = new Map(DEFAULT_LOAN_PRODUCTS.map((p) => [p.id, p]));
        overrides.products.forEach((p) => merged.set(p.id, p));
        setProducts(Array.from(merged.values()));
      }
      if (overrides.articles.length > 0) {
        const merged = new Map(DEFAULT_FINANCIAL_ARTICLES.map((a) => [a.id, a]));
        overrides.articles.forEach((a) => merged.set(a.id, a));
        setArticles(Array.from(merged.values()));
      }
      if (overrides.settings) {
        setPlatformSettings(overrides.settings);
      }
    } catch (err) {
      console.error('Catalog refresh skipped:', err);
    }
  }, []);

  const syncSignedInUser = useCallback(async (u: User | null) => {
    if (!u) {
      setProfile(null);
      setAdminMember(null);
      return;
    }
    if (u.emailVerified) {
      const prof = await ensureUserProfileAndRole(
        u.uid,
        u.email || '',
        u.displayName || '1BANK Customer',
      );
      setProfile(prof);
      const adm = await checkAdminMembership(u.uid, u.email, u.emailVerified);
      setAdminMember(adm);
    } else {
      setProfile({
        uid: u.uid,
        fullName: u.displayName || '1BANK Customer',
        email: u.email || '',
        status: 'active',
        profileCompletion: 20,
      });
      setAdminMember(null);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      try {
        await syncSignedInUser(u);
      } catch (e) {
        console.error('Auth sync error:', e);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, [syncSignedInUser]);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await syncSignedInUser(auth.currentUser);
    }
  }, [syncSignedInUser]);

  const loginWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    await syncSignedInUser(cred.user);
    return cred.user;
  }, [syncSignedInUser]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      await syncSignedInUser(cred.user);
      return cred.user;
    },
    [syncSignedInUser],
  );

  const registerWithEmail = useCallback(
    async (fullName: string, email: string, mobile: string, password: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: fullName });
      await sendEmailVerification(cred.user);
      if (cred.user.emailVerified) {
        await ensureUserProfileAndRole(cred.user.uid, email, fullName, mobile);
      }
      return cred.user;
    },
    [],
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setAdminMember(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        profile,
        adminMember,
        isAdmin: Boolean(adminMember && adminMember.isActive),
        theme,
        toggleTheme,
        categories,
        lenders,
        products,
        articles,
        platformSettings,
        refreshCatalog,
        refreshProfile,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
