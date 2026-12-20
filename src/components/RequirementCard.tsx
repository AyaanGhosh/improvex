import React from 'react';
import {
  ArrowBigDown,
  ArrowBigUp,
  Bookmark,
  BookmarkCheck,
  Coins,
  MessageSquare,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { Requirement } from '../types';
import {
  cn,
  formatDemoUsd,
  formatRelativeDate,
  REQUIREMENT_STATUS_COLORS,
} from '../utils/formatters';

interface RequirementCardProps {
  requirement: Requirement;
}

export const RequirementCard: React.FC<RequirementCardProps> = ({ requirement }) => {
  const { profile } = useAuth();
  const { userVotes, savedIds, voteRequirement, toggleSaveRequirement } = useData();
  const activeVote = userVotes[requirement.id] ?? 0;
  const isSaved = savedIds.includes(requirement.id);

  return (
    <article className="glass-panel glass-card-hover flex gap-4 rounded-2xl p-5">
      {/* Vote Column */}
      <div className="flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-[#08091b] px-2 py-2.5">
        <button
          type="button"
          onClick={() => profile && voteRequirement(requirement.id, 1)}
          title={profile ? 'Upvote idea' : 'Sign in to vote'}
          className={cn(
            'rounded-lg p-1 transition',
            activeVote === 1
              ? 'bg-violet-500/25 text-violet-300'
              : 'text-slate-400 hover:bg-white/5 hover:text-white',
            !profile && 'cursor-not-allowed opacity-60',
          )}
        >
          <ArrowBigUp className={cn('h-5 w-5', activeVote === 1 && 'fill-current')} />
        </button>
        <span className="font-mono text-sm font-bold text-white">{requirement.score}</span>
        <button
          type="button"
          onClick={() => profile && voteRequirement(requirement.id, -1)}
          title={profile ? 'Downvote idea' : 'Sign in to vote'}
          className={cn(
            'rounded-lg p-1 transition',
            activeVote === -1
              ? 'bg-pink-500/25 text-pink-300'
              : 'text-slate-400 hover:bg-white/5 hover:text-white',
            !profile && 'cursor-not-allowed opacity-60',
          )}
        >
          <ArrowBigDown className={cn('h-5 w-5', activeVote === -1 && 'fill-current')} />
        </button>
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {requirement.platform_name && (
            <Link
              to={`/platforms/${requirement.platform_slug || ''}`}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-cyan-300 hover:border-cyan-400/40"
            >
              {requirement.platform_name}
            </Link>
          )}
          <span
            className={cn(
              'rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold',
              REQUIREMENT_STATUS_COLORS[requirement.status],
            )}
          >
            {requirement.status}
          </span>
          <span className="rounded-lg bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
            {requirement.category}
          </span>
          {requirement.reward_offer_usd && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
              <Coins className="h-3 w-3" />
              {formatDemoUsd(requirement.reward_offer_usd)} Demo Credit
            </span>
          )}
        </div>

        <Link
          to={`/requirements/${requirement.id}`}
          className="mt-2.5 block font-display text-lg font-bold text-white transition hover:text-cyan-300"
        >
          {requirement.title}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-300">
          {requirement.detailed_explanation}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span>
              by <strong className="text-slate-200">@{requirement.author_username || 'user'}</strong>
            </span>
            <span>•</span>
            <span>{formatRelativeDate(requirement.created_at)}</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={`/requirements/${requirement.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <MessageSquare className="h-3.5 w-3.5 text-violet-400" />
              {requirement.comments_count}
            </Link>
            {profile && (
              <button
                type="button"
                onClick={() => toggleSaveRequirement(requirement.id)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg px-2 py-1 transition',
                  isSaved
                    ? 'bg-fuchsia-500/15 text-fuchsia-300'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white',
                )}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-3.5 w-3.5" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" />
                )}
                {isSaved ? 'Saved' : 'Save'}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
