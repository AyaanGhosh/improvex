import React from 'react';
import { Clock, Coins, Info, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { formatDemoUsd, formatRelativeDate } from '../utils/formatters';

interface RewardsContentProps {
  inDashboard?: boolean;
}

const RewardsContent: React.FC<RewardsContentProps> = () => {
  const { profile } = useAuth();
  const { rewardOffers, rewardTransactions } = useData();

  const userTxs = profile
    ? rewardTransactions.filter((t) => t.user_id === profile.id)
    : rewardTransactions;

  const approvedTotal = userTxs
    .filter((t) => t.status === 'Approved')
    .reduce((acc, t) => acc + t.amount_usd, 0);
  const pendingTotal = userTxs
    .filter((t) => t.status === 'Pending')
    .reduce((acc, t) => acc + t.amount_usd, 0);

  return (
    <div className="space-y-6">
      {/* Mandatory Simulated Non-Cash Disclaimer */}
      <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
        <div className="flex items-center gap-2 font-bold text-amber-300">
          <Info className="h-4 w-4 shrink-0" />
          Simulated Internal Demo Reward Ledger (Non-Cash & Non-Withdrawable)
        </div>
        <p className="mt-1">
          All USD-denominated reward credits shown in ImproveX 2.0 are simulated internal demo
          recognition credits only. They do not represent real money, deposits, bank transfers, or
          withdrawable funds.
        </p>
      </div>

      {/* Wallet Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-panel rounded-2xl p-5">
          <span className="text-xs text-slate-400">Approved Demo Credits</span>
          <p className="mt-2 font-display text-3xl font-extrabold text-emerald-300">
            {formatDemoUsd(approvedTotal)}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-200/80">
            <ShieldCheck className="h-3.5 w-3.5" /> Non-cash demo ledger
          </span>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <span className="text-xs text-slate-400">Pending Demo Credits</span>
          <p className="mt-2 font-display text-3xl font-extrabold text-amber-300">
            {formatDemoUsd(pendingTotal)}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="h-3.5 w-3.5" /> Awaiting developer review
          </span>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <span className="text-xs text-slate-400">Open Developer Offers</span>
          <p className="mt-2 font-display text-3xl font-extrabold text-cyan-300">
            {rewardOffers.filter((o) => o.status === 'Open').length}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Coins className="h-3.5 w-3.5" /> Active requirement bounties
          </span>
        </div>
      </div>

      {/* Open Developer Reward Offers */}
      <section className="glass-panel rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-white">
            Developer Demo Reward Offers
          </h2>
          <Link to="/developer" className="text-xs font-semibold text-cyan-300 hover:underline">
            Developers: Create Offer →
          </Link>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {rewardOffers.map((offer) => (
            <div key={offer.id} className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-cyan-300">
                    {offer.platform_name} • {offer.company_name}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-bold text-white">{offer.title}</h3>
                </div>
                <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-sm font-bold text-emerald-300">
                  {formatDemoUsd(offer.amount_usd)}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300">{offer.description}</p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>Status: {offer.status} (Demo Credit)</span>
                <Link
                  to={`/requirements/${offer.requirement_id}`}
                  className="font-semibold text-violet-300 hover:underline"
                >
                  View Idea →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ledger History */}
      <section className="glass-panel rounded-3xl p-6">
        <h2 className="font-display text-xl font-bold text-white">Demo Reward Ledger History</h2>
        <p className="mt-1 text-xs text-slate-400">
          Immutable simulation entries — cannot be edited by ordinary users.
        </p>

        {userTxs.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No demo reward transactions recorded yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-3 pr-4">Description</th>
                  <th className="py-3 pr-4">Platform</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Demo Credit (USD)</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {userTxs.map((tx) => (
                  <tr key={tx.id} className="text-slate-200">
                    <td className="py-3 pr-4 font-medium">{tx.description}</td>
                    <td className="py-3 pr-4 text-cyan-300">{tx.platform_name || 'General'}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          tx.status === 'Approved'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : tx.status === 'Pending'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold text-emerald-300">
                      {formatDemoUsd(tx.amount_usd)}
                    </td>
                    <td className="py-3 text-slate-400">{formatRelativeDate(tx.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export const RewardsPublicPage: React.FC = () => (
  <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
    <div className="mb-8">
      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
        Recognition & Demo Incentives
      </span>
      <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
        Demo Rewards & Offers
      </h1>
    </div>
    <RewardsContent />
  </div>
);

export const DashboardRewardsPage: React.FC = () => (
  <DashboardLayout>
    <RewardsContent inDashboard />
  </DashboardLayout>
);
