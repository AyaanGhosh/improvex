import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Chrome, Lock, Mail, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { signInWithEmail, signInWithGoogle, signInPreviewDemo, isSupabaseReady } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || password.length < 6) {
      setError('Enter a valid email address and password (minimum 6 characters).');
      return;
    }
    setLoading(true);
    const res = await signInWithEmail(email.trim(), password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      navigate(redirectTo, { replace: true });
    }
  };

  const handleGoogle = async () => {
    setError(null);
    const res = await signInWithGoogle();
    if (res.error) setError(res.error);
  };

  const handlePreview = (role: 'user' | 'developer' | 'admin') => {
    signInPreviewDemo(role);
    navigate(role === 'developer' ? '/developer' : role === 'admin' ? '/admin' : redirectTo, {
      replace: true,
    });
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="glass-panel w-full rounded-3xl p-7 sm:p-8">
        <div className="text-center">
          <img src="/assets/logo.svg" alt="ImproveX 2.0" className="mx-auto h-12 w-12 rounded-2xl" />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-white">
            Welcome Back to ImproveX
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Sign in to submit bug reports, vote on ideas, and manage your contributions.
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <Link to="/forgot-password" className="text-xs text-cyan-300 hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>OR</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          <Chrome className="h-4 w-4 text-cyan-300" />
          Continue with Google
        </button>

        {!isSupabaseReady && (
          <div className="mt-6 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <Sparkles className="h-4 w-4" />
              Local Preview Quick Access
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              Supabase `.env` is not configured yet. Test all dashboards locally using a preview
              persona:
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handlePreview('user')}
                className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                Contributor
              </button>
              <button
                type="button"
                onClick={() => handlePreview('developer')}
                className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-white/10"
              >
                Developer
              </button>
              <button
                type="button"
                onClick={() => handlePreview('admin')}
                className="rounded-lg border border-white/15 bg-white/5 px-2 py-1.5 text-xs font-semibold text-amber-300 hover:bg-white/10"
              >
                Moderator
              </button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-400">
          New to ImproveX?{' '}
          <Link to="/register" className="font-semibold text-fuchsia-300 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};
