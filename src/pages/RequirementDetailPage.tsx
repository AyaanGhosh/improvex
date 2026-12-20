import React, { useState } from 'react';
import {
  ArrowBigDown,
  ArrowBigUp,
  Bookmark,
  BookmarkCheck,
  Coins,
  Flag,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CommentThread } from '../components/CommentThread';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { RequirementStatus } from '../types';
import {
  cn,
  formatDemoUsd,
  formatRelativeDate,
  REQUIREMENT_STATUS_COLORS,
} from '../utils/formatters';

const STATUS_OPTIONS: RequirementStatus[] = [
  'New',
  'Under Review',
  'Accepted',
  'In Development',
  'Implemented',
  'Declined',
];

export const RequirementDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const {
    requirements,
    rewardOffers,
    userVotes,
    savedIds,
    voteRequirement,
    toggleSaveRequirement,
    updateRequirementStatus,
    flagContent,
  } = useData();
  const [notice, setNotice] = useState<string | null>(null);

  const req = requirements.find((r) => r.id === id);

  if (!req) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <h1 className="font-display text-2xl font-bold text-white">Requirement Not Found</h1>
          <Link to="/requirements" className="mt-4 inline-block text-sm text-cyan-300 hover:underline">
            Back to Requirements Marketplace
          </Link>
        </div>
      </div>
    );
  }

  const activeVote = userVotes[req.id] ?? 0;
  const isSaved = savedIds.includes(req.id);
  const relatedOffers = rewardOffers.filter((o) => o.requirement_id === req.id);
  const canUpdateStatus =
    profile && ['developer', 'company', 'admin'].includes(profile.role);

  const handleStatusChange = async (status: RequirementStatus) => {
    const res = await updateRequirementStatus(req.id, status);
    setNotice(res.error ? res.error : `Requirement status updated to "${status}".`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <Link to="/requirements" className="text-cyan-300 hover:underline">
          ← Back to Marketplace
        </Link>
        {profile && (
          <button
            type="button"
            onClick={async () => {
              await flagContent({
                targetType: 'requirement',
                targetId: req.id,
                targetTitle: req.title,
                reason: 'Flagged for moderation review',
              });
              setNotice('Flagged for moderation review.');
            }}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-300"
          >
            <Flag className="h-3.5 w-3.5" /> Flag Idea
          </button>
        )}
      </div>

      <article className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row">
          {/* Vote Bar */}
          <div className="flex shrink-0 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#08091b] p-3 sm:flex-col sm:py-4">
            <button
              type="button"
              disabled={!profile}
              onClick={() => voteRequirement(req.id, 1)}
              className={cn(
                'rounded-xl p-2 transition',
                activeVote === 1
                  ? 'bg-violet-500/25 text-violet-300'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white',
                !profile && 'cursor-not-allowed opacity-60',
              )}
              title={profile ? 'Upvote' : 'Sign in to vote'}
            >
              <ArrowBigUp className={cn('h-6 w-6', activeVote === 1 && 'fill-current')} />
            </button>
            <div className="text-center">
              <span className="block font-mono text-xl font-extrabold text-white">{req.score}</span>
              <span className="text-[10px] text-slate-400">
                +{req.upvotes_count} / -{req.downvotes_count}
              </span>
            </div>
            <button
              type="button"
              disabled={!profile}
              onClick={() => voteRequirement(req.id, -1)}
              className={cn(
                'rounded-xl p-2 transition',
                activeVote === -1
                  ? 'bg-pink-500/25 text-pink-300'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white',
                !profile && 'cursor-not-allowed opacity-60',
              )}
              title={profile ? 'Downvote' : 'Sign in to vote'}
            >
              <ArrowBigDown className={cn('h-6 w-6', activeVote === -1 && 'fill-current')} />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {req.platform_name && (
                <Link
                  to={`/platforms/${req.platform_slug || ''}`}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-cyan-300 hover:border-cyan-400/50"
                >
                  {req.platform_name}
                </Link>
              )}
              <span
                className={cn(
                  'rounded-lg border px-3 py-1 text-xs font-semibold',
                  REQUIREMENT_STATUS_COLORS[req.status],
                )}
              >
                {req.status}
              </span>
              <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                {req.category}
              </span>
            </div>

            <h1 className="mt-4 flex items-start gap-2.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
              <Lightbulb className="mt-1 h-7 w-7 shrink-0 text-violet-400" />
              <span>{req.title}</span>
            </h1>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
              <span>
                Proposed by <strong className="text-slate-200">{req.author_name}</strong> (@
                {req.author_username}) • {formatRelativeDate(req.created_at)}
              </span>

              {profile && (
                <button
                  type="button"
                  onClick={() => toggleSaveRequirement(req.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-semibold transition',
                    isSaved
                      ? 'border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-300'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:text-white',
                  )}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                  {isSaved ? 'Saved Idea' : 'Save Idea'}
                </button>
              )}
            </div>

            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-200">
              {req.detailed_explanation}
            </p>
          </div>
        </div>

        {/* Structured Breakdown */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Problem Being Solved
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{req.problem_solved}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Proposed Solution
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{req.proposed_solution}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Expected Benefits
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{req.expected_benefits}</p>
          </div>
        </div>

        {/* Developer Reward Offers */}
        {relatedOffers.length > 0 && (
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-emerald-300">
                <Coins className="h-4 w-4" />
                Active Developer Demo Reward Offer
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                Simulated Non-Cash Demo Credit
              </span>
            </div>
            {relatedOffers.map((offer) => (
              <div key={offer.id} className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {offer.title} — {offer.company_name}
                  </p>
                  <p className="text-xs text-slate-300">{offer.description}</p>
                </div>
                <span className="font-mono text-lg font-extrabold text-emerald-300">
                  {formatDemoUsd(offer.amount_usd)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Developer Status Controls */}
        {canUpdateStatus && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-200">
              <ShieldCheck className="h-4 w-4 text-cyan-300" />
              Developer Roadmap Status
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition',
                    req.status === st
                      ? 'bg-violet-600 text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-white/15',
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        )}

        {notice && <p className="mt-4 text-xs font-medium text-cyan-300">{notice}</p>}
      </article>

      <CommentThread targetType="requirement" targetId={req.id} />
    </div>
  );
};
