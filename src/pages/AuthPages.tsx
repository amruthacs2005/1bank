import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Mail, AlertCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { BrandLogo } from '../components/BrandLogo.tsx';
import { GENERATED_MEDIA, ResilientImage } from '../components/FintechIllustrations.tsx';
import { Tilt3DCard } from '../components/MotionPrimitives.tsx';

interface AuthPagesProps {
  mode: 'login' | 'register' | 'forgot-password';
  navigate: (path: string) => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({ mode, navigate }) => {
  const {
    user,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshProfile,
  } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Please use Google Sign-In below for instant access, or enable Email/Password under Authentication > Sign-in method.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Incorrect email or password. Please check your credentials.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists. Please sign in instead.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Please choose a stronger password (at least 6 characters).';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Sign-in window was closed before completion.';
    }
    return msg;
  };

  const handleGoogle = async () => {
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/dashboard');
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const loggedUser = await loginWithEmail(email.trim(), password);
        if (loggedUser.emailVerified) {
          navigate('/dashboard');
        } else {
          setInfoMsg('Please verify your email address using the link sent to your inbox.');
        }
      } else if (mode === 'register') {
        await registerWithEmail(fullName.trim(), email.trim(), mobile.trim(), password);
        setInfoMsg(
          'Account created! A verification email has been sent to your inbox. Please verify your email, then click Refresh Status below.',
        );
      } else {
        await sendPasswordReset(email.trim());
        setInfoMsg('Password reset instructions have been sent to your email address.');
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  if (user && !user.emailVerified) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white dark:bg-[#210B1A] border border-pink-200 dark:border-pink-800 rounded-3xl p-8 space-y-5 text-center card-3d">
          <Mail className="w-10 h-10 text-[#EC4899] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#2A0D1E] dark:text-white">
            Verify Your Email Address
          </h1>
          <p className="text-sm text-[#643B52] dark:text-pink-100/80">
            Signed in as <strong>{user.email}</strong>. Please open the verification link sent to
            your email before accessing protected customer portal features.
          </p>
          {infoMsg && <p className="text-xs text-[#0D9488] dark:text-[#2DD4BF] font-medium">{infoMsg}</p>}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={async () => {
                await refreshProfile();
                navigate('/dashboard');
              }}
              className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl btn-3d-pink text-white text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              I Have Verified — Continue
            </button>
            <button
              type="button"
              onClick={async () => {
                await resendVerificationEmail();
                setInfoMsg('Verification email resent.');
              }}
              className="py-2.5 rounded-xl border border-pink-200 dark:border-pink-800 text-xs font-semibold"
            >
              Resend Verification Email
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#210B1A] border border-pink-200 dark:border-pink-800/70 rounded-3xl overflow-hidden card-3d"
      >
        {/* Left Light-Pink 3D Visual Panel */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#FCE7F3] via-[#FFF7FA] to-[#FBCFE8] dark:from-[#160711] dark:to-[#3B102E] text-[#2A0D1E] dark:text-white p-8 flex-col justify-between relative overflow-hidden border-r border-pink-200/80 dark:border-pink-800/60">
          <div
            className="absolute -bottom-20 -right-20 w-56 h-56 rounded-full opacity-45 blur-2xl pointer-events-none"
            style={{ background: 'radial-gradient(circle, #F472B6 0%, transparent 70%)' }}
          />
          <BrandLogo size="sm" />
          <Tilt3DCard maxTilt={6} className="relative rounded-2xl overflow-hidden border border-white/60 dark:border-pink-700/50 my-6 shadow-xl">
            <ResilientImage
              src={GENERATED_MEDIA.aboutArchitecture}
              alt="1BANK secure account portal"
              className="w-full aspect-[4/3] object-cover"
            />
          </Tilt3DCard>
          <div className="space-y-2 text-xs text-[#643B52] dark:text-pink-100/80">
            <div className="flex items-center gap-2 text-[#DB2777] dark:text-[#F472B6] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Role-Isolated Customer Portal</span>
            </div>
            <p className="leading-relaxed">
              Save EMI schedules, run preliminary eligibility checks, and track every loan
              milestone transparently.
            </p>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 space-y-6">
          <div className="space-y-2">
            <div className="lg:hidden">
              <BrandLogo size="sm" />
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#2A0D1E] dark:text-white pt-1">
              {mode === 'login'
                ? 'Sign In to 1BANK'
                : mode === 'register'
                ? 'Create Your 1BANK Account'
                : 'Reset Your Password'}
            </h1>
            <p className="text-sm text-[#643B52] dark:text-pink-200/75">
              {mode === 'login'
                ? 'Access your loan applications, saved EMI plans, and documents.'
                : mode === 'register'
                ? 'Compare offers, check eligibility, and track applications securely.'
                : 'Enter your registered email to receive a password reset link.'}
            </p>
          </div>

          {mode !== 'forgot-password' && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#2A0D1E] hover:bg-[#3F162E] dark:bg-white dark:text-[#2A0D1E] dark:hover:bg-pink-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2.5 shadow-sm"
              >
                <span>Continue with Google</span>
              </button>
              <div className="flex items-center gap-3 text-xs text-[#8D5B74] dark:text-pink-200/60">
                <div className="h-px flex-1 bg-pink-100 dark:bg-pink-900" />
                <span>or with email</span>
                <div className="h-px flex-1 bg-pink-100 dark:bg-pink-900" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200 dark:border-pink-800 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>

            {mode !== 'forgot-password' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => navigate('/forgot-password')}
                      className="text-xs text-[#DB2777] dark:text-[#F472B6] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200 dark:border-pink-800 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                />
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {infoMsg && (
              <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 text-xs text-teal-700 dark:text-teal-300 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl btn-3d-pink text-white text-sm font-semibold disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
            </button>
          </form>

          <div className="pt-4 border-t border-pink-100 dark:border-pink-900 text-center text-xs text-[#643B52] dark:text-pink-200/75">
            {mode === 'login' ? (
              <>
                New to 1BANK?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/register')}
                  className="font-semibold text-[#DB2777] dark:text-[#F472B6] hover:underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="font-semibold text-[#DB2777] dark:text-[#F472B6] hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
