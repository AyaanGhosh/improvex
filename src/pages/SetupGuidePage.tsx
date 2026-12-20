import React from 'react';
import { CheckCircle2, Database, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const SetupGuidePage: React.FC = () => {
  const { isSupabaseReady } = useAuth();
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Backend & Auth Configuration Checklist
            </span>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-white">
              Supabase & Google OAuth Setup
            </h1>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${
              isSupabaseReady
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            {isSupabaseReady ? 'Supabase Connected' : 'Local Preview Mode'}
          </span>
        </div>

        <div className="mt-8 space-y-6 text-sm text-slate-300">
          <section className="rounded-2xl border border-white/10 bg-[#08091b] p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <KeyRound className="h-5 w-5 text-violet-400" />
              1. Supply Your Supabase Project URL & Publishable Key
            </h2>
            <p className="mt-2">
              Copy <code className="text-cyan-300">.env.example</code> to{' '}
              <code className="text-cyan-300">.env</code> in the project root and paste your
              publishable credentials from <strong>Supabase Dashboard → Settings → API</strong>:
            </p>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-black/50 p-4 font-mono text-xs text-slate-200">
              {`VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co\nVITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY`}
            </pre>
            <p className="mt-2 text-xs text-amber-300">
              Security rule: Never put your `service_role` secret key or database password in `.env`
              or frontend code.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#08091b] p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <Database className="h-5 w-5 text-cyan-400" />
              2. Run SQL Migrations & Row Level Security Policies
            </h2>
            <p className="mt-2">
              Open your Supabase <strong>SQL Editor</strong> and execute these two migration files
              in order:
            </p>
            <ul className="mt-3 space-y-2 font-mono text-xs text-cyan-200">
              <li>1. supabase/migrations/001_initial_schema.sql</li>
              <li>2. supabase/migrations/002_seed_platforms.sql</li>
            </ul>
            <p className="mt-2 text-xs text-slate-400">
              This creates all 13 tables, triggers, indexes, the public `bug-screenshots` storage
              bucket, and strict Row Level Security policies.
            </p>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#08091b] p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <ShieldCheck className="h-5 w-5 text-pink-400" />
              3. Configure Google Cloud OAuth Credentials
            </h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
              <li>
                In <strong>Google Cloud Console → APIs & Services → Credentials</strong>, create an{' '}
                <strong>OAuth 2.0 Client ID</strong> (Web application).
              </li>
              <li>
                Add your Supabase callback URI as an Authorized Redirect URI:{' '}
                <code className="text-cyan-300">
                  https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
                </code>
              </li>
              <li>
                Paste the Google Client ID and Client Secret into{' '}
                <strong>Supabase Dashboard → Authentication → Providers → Google</strong>.
              </li>
              <li>
                In <strong>Supabase → Authentication → URL Configuration</strong>, set Site URL to{' '}
                <code className="text-cyan-300">{origin}</code> and add{' '}
                <code className="text-cyan-300">{origin}/auth/callback</code> and{' '}
                <code className="text-cyan-300">{origin}/reset-password</code> to Redirect URLs.
              </li>
            </ol>
          </section>

          <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              After adding your keys to `.env`, restart `npm run dev` so Vite loads the new
              environment variables.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
