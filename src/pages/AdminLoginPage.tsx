import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { checkAdminMembership } from '../lib/firebase.ts';

export const AdminLoginPage: React.FC<{ navigate: (path: string) => void }> = ({ navigate }) => {
  const { user, isAdmin, loginWithGoogle, loginWithEmail, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const verifyServerAndRedirect = async (firebaseUser: NonNullable<typeof user>) => {
    const idToken = await firebaseUser.getIdToken();
    const res = await fetch('/api/auth/verify', {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!res.ok) {
      throw new Error('Server-side token verification failed.');
    }
    const verified = await res.json();
    const adminRec = await checkAdminMembership(
      verified.uid,
      verified.email,
      verified.emailVerified,
    );
    if (!adminRec) {
      await logout();
      throw new Error(
        'Access Denied: This account is not authorized for 1BANK Admin Operations.',
      );
    }
    navigate('/admin/dashboard');
  };

  const handleGoogleAdmin = async () => {
    setError('');
    setLoading(true);
    try {
      const u = await loginWithGoogle();
      await verifyServerAndRedirect(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const u = await loginWithEmail(email.trim(), password);
      await verifyServerAndRedirect(u);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  if (user && isAdmin) {
    return (
      <div className="min-h-screen bg-[#160711] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-[#210B1A] border border-pink-900/60 rounded-3xl p-8 text-center space-y-5 shadow-2xl shadow-pink-950/50">
          <ShieldCheck className="w-12 h-12 text-[#14B8A6] mx-auto" />
          <h1 className="font-display text-2xl font-bold">Admin Session Verified</h1>
          <p className="text-sm text-pink-100/80">
            Signed in as <strong>{user.email}</strong>.
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard')}
            className="w-full py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold"
          >
            Enter Admin Operations Portal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#160711] text-white flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#210B1A] border border-pink-900/60 rounded-3xl p-8 space-y-6 shadow-2xl shadow-pink-950/50">
        <div className="space-y-2">
          <BrandLogo light size="sm" />
          <div className="flex items-center gap-2 pt-3 text-xs font-semibold text-[#F472B6]">
            <Lock className="w-3.5 h-3.5" />
            <span>Restricted Operations Gateway</span>
          </div>
          <h1 className="font-display text-2xl font-extrabold">1BANK Admin Login</h1>
          <p className="text-xs text-pink-200/75 leading-relaxed">
            Authorized staff and super-admin accounts only. Access is verified server-side and
            enforced by Firestore security rules.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleAdmin}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-white text-[#2A0D1E] hover:bg-pink-50 text-sm font-bold transition-colors shadow-sm"
        >
          {loading ? 'Verifying Credentials...' : 'Sign In With Authorized Google Account'}
        </button>

        <div className="flex items-center gap-3 text-xs text-pink-300/60">
          <div className="h-px flex-1 bg-pink-900/60" />
          <span>or admin email</span>
          <div className="h-px flex-1 bg-pink-900/60" />
        </div>

        <form onSubmit={handleEmailAdmin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-pink-100 mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#160711] border border-pink-900/70 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-pink-100 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#160711] border border-pink-900/70 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-xs text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold"
          >
            Authenticate Admin
          </button>
        </form>

        <div className="pt-3 border-t border-pink-900/60 text-center">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-xs text-pink-300/70 hover:text-white"
          >
            Return to 1BANK Marketplace
          </button>
        </div>
      </div>
    </div>
  );
};
