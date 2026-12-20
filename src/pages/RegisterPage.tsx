import React, { useState } from 'react';
import { AlertCircle, Building2, CheckCircle2, Chrome, Lock, Mail, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/formatters';

export const RegisterPage: React.FC = () => {
  const { signUpWithEmail, signInWithGoogle } = useAuth();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'developer' | 'company'>('user');
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifiedNotice, setVerifiedNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) {
      setError('Username must be at least 3 alphanumeric/underscore characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if ((role === 'developer' || role === 'company') && !companyName.trim()) {
      setError('Please enter your studio or company name for developer accounts.');
      return;
    }

    setLoading(true);
    const res = await signUpWithEmail({
      email: email.trim(),
      password,
      fullName: fullName.trim(),
      username: cleanUsername,
      role,
      companyName: companyName.trim() || undefined,
    });
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.needsEmailVerification) {
      setVerifiedNotice(true);
    }
  };

  if (verifiedNotice) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
        <div className="glass-panel w-full rounded-3xl p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h1 className="mt-4 font-display text-2xl font-bold text-white">Verify Your Email</h1>
          <p className="mt-2 text-sm text-slate-300">
            We sent a verification link to <strong className="text-white">{email}</strong>. Click
            the link in your inbox to activate your ImproveX account.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-lg items-center px-4 py-12">
      <div className="glass-panel w-full rounded-3xl p-7 sm:p-8">
        <div className="text-center">
          <h1 className="font-display text-2xl font-extrabold text-white">Create Your Account</h1>
          <p className="mt-1 text-sm text-slate-400">
            Join contributors, product testers, and engineering teams on ImproveX 2.0.
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Account Type Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Account Type</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'user', label: 'Contributor' },
                { id: 'developer', label: 'Developer' },
                { id: 'company', label: 'Company' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id as typeof role)}
                  className={cn(
                    'rounded-xl border py-2 text-xs font-semibold transition',
                    role === item.id
                      ? 'border-violet-400 bg-violet-500/20 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aria Chen"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ariavector"
                required
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          {(role === 'developer' || role === 'company') && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Studio / Company Name
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="NovaLabs Studio"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>
          )}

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
                className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Password (min 8 characters)
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                required
                minLength={8}
                className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-4 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <div className="h-px flex-1 bg-white/10" />
          <span>OR</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={() => signInWithGoogle().then((r) => r.error && setError(r.error))}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.04] py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          <Chrome className="h-4 w-4 text-cyan-300" />
          Sign up with Google
        </button>

        <p className="mt-6 text-center text-xs text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-cyan-300 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};
