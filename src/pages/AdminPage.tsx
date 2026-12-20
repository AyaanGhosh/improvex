import React from 'react';
import { CheckCircle2, Coins, Globe, ShieldAlert, XCircle } from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatDemoUsd, formatRelativeDate } from '../utils/formatters';

export const AdminPage: React.FC = () => {
  const { platforms, moderationReports, rewardOffers, resolveModerationReport } = useData();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300">
          <ShieldAlert className="h-3.5 w-3.5" />
          Protected Administration & Moderation Console
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-white">
          Platform Moderation & Operations
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Review flagged reports, handle spam, monitor platform listings, and audit demo reward
          offers. Public users cannot access this view.
        </p>
      </div>

      {/* Moderation Queue */}
      <section className="glass-panel rounded-3xl p-6">
        <h2 className="font-display text-xl font-bold text-white">
          Flagged Content & Spam Queue ({moderationReports.length})
        </h2>
        <div className="mt-4 space-y-3">
          {moderationReports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#08091b] p-4"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded bg-white/10 px-2 py-0.5 font-semibold uppercase text-cyan-300">
                    {rep.target_type}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-semibold ${
                      rep.status === 'Open'
                        ? 'bg-amber-500/20 text-amber-300'
                        : rep.status === 'Resolved'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-600/20 text-slate-400'
                    }`}
                  >
                    {rep.status}
                  </span>
                  <span className="text-slate-500">{formatRelativeDate(rep.created_at)}</span>
                </div>
                <p className="mt-1.5 font-display text-sm font-bold text-white">
                  {rep.target_title}
                </p>
                <p className="text-xs text-slate-400">
                  Reason: {rep.reason} • Flagged by @{rep.reporter_username}
                </p>
              </div>

              {rep.status === 'Open' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => resolveModerationReport(rep.id, 'Resolved')}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveModerationReport(rep.id, 'Dismissed')}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/15"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Platform Listings Audit */}
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Globe className="h-5 w-5 text-cyan-400" />
            Platform Directory ({platforms.length} Listed)
          </h2>
          <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
            {platforms.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#08091b] px-4 py-2.5 text-xs"
              >
                <span className="font-semibold text-white">{p.name}</span>
                <span className="text-slate-400">
                  {p.category} • Activity {p.activity_score}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Reward Offer Monitor */}
        <section className="glass-panel rounded-3xl p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <Coins className="h-5 w-5 text-emerald-400" />
            Demo Reward Offers Monitor ({rewardOffers.length})
          </h2>
          <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
            {rewardOffers.map((o) => (
              <div
                key={o.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#08091b] px-4 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-white">{o.title}</p>
                  <p className="text-slate-400">
                    {o.company_name} • {o.status}
                  </p>
                </div>
                <span className="font-mono font-bold text-emerald-300">
                  {formatDemoUsd(o.amount_usd)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
