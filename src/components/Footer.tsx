import React from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#04040e]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <img src="/assets/logo.svg" alt="ImproveX 2.0" className="h-8 w-8 rounded-lg" />
              <span className="font-display text-lg font-extrabold text-white">
                Improve<span className="text-fuchsia-400">X</span> 2.0
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              A community-driven marketplace connecting everyday users, product testers,
              and engineering teams to shape better software experiences.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-200/90">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Independent community platform. Not officially affiliated with any listed brand.
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-white">Marketplace</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/explore" className="hover:text-cyan-300">
                  Explore Platforms
                </Link>
              </li>
              <li>
                <Link to="/requirements" className="hover:text-cyan-300">
                  Requirements & Ideas
                </Link>
              </li>
              <li>
                <Link to="/leaderboard" className="hover:text-cyan-300">
                  Top Contributors
                </Link>
              </li>
              <li>
                <Link to="/rewards" className="hover:text-cyan-300">
                  Demo Reward Ledger
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-white">Platform & Setup</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/developer" className="hover:text-cyan-300">
                  Developer Console
                </Link>
              </li>
              <li>
                <Link to="/setup" className="hover:text-cyan-300">
                  Supabase & OAuth Setup
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-cyan-300">
                  Responsible Disclosure Policy
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-cyan-300">
                  Moderation Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ImproveX 2.0 — Built as a community product improvement marketplace.</p>
          <p className="inline-flex items-center gap-1.5 text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
            Demo credits are simulated, non-cash, and non-withdrawable.
          </p>
        </div>
      </div>
    </footer>
  );
};
