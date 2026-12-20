import React from 'react';
import { Coins, Compass, ShieldAlert, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-7 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-200">
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          About ImproveX 2.0
        </div>
        <h1 className="mt-4 font-display text-3xl font-extrabold text-white sm:text-4xl">
          Making Software Better Together
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
          ImproveX 2.0 is a community-driven product improvement marketplace where users, QA
          testers, designers, and engineers collaborate openly on bugs, reviews, and high-impact
          feature specifications.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-amber-300">
              <ShieldAlert className="h-5 w-5" />
              Responsible Security Disclosure
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-amber-100/90">
              ImproveX does not permit unauthorized security testing or public disclosure of
              exploitable security vulnerabilities. Sensitive security findings must always be sent
              through the vendor’s official private disclosure channel.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-emerald-300">
              <Coins className="h-5 w-5" />
              Simulated Demo Credits
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-emerald-100/90">
              Reward credits in USD denomination on ImproveX 2.0 are simulated, non-cash, and
              non-withdrawable demo recognition ledger entries. No real money transfers occur.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-[#08091b] p-5 text-xs leading-relaxed text-slate-300">
          <strong className="text-white">Brand Independence Notice:</strong> Listed platforms such
          as YouTube, GitHub, ChatGPT, Notion, Spotify, and others are included as subjects of
          independent community feedback. ImproveX is not officially affiliated with, sponsored by,
          or endorsed by any listed brand.
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Compass className="h-4 w-4" /> Explore Platforms
          </Link>
          <Link
            to="/setup"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Supabase Setup Guide
          </Link>
        </div>
      </div>
    </div>
  );
};
