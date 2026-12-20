import React from 'react';
import { Bug, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BugReport } from '../types';
import { BUG_STATUS_COLORS, cn, formatRelativeDate } from '../utils/formatters';

interface BugCardProps {
  bug: BugReport;
}

const SEVERITY_STYLE: Record<BugReport['severity'], string> = {
  Low: 'text-slate-300 bg-slate-500/15 border-slate-500/30',
  Medium: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  High: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
  Critical: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
};

export const BugCard: React.FC<BugCardProps> = ({ bug }) => {
  return (
    <article className="glass-panel glass-card-hover rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {bug.platform_name && (
            <Link
              to={`/platforms/${bug.platform_slug || ''}`}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-cyan-300 hover:border-cyan-400/40"
            >
              {bug.platform_name}
            </Link>
          )}
          <span
            className={cn(
              'rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold',
              BUG_STATUS_COLORS[bug.status],
            )}
          >
            {bug.status}
          </span>
          <span
            className={cn(
              'rounded-lg border px-2 py-0.5 text-[11px] font-semibold',
              SEVERITY_STYLE[bug.severity],
            )}
          >
            {bug.severity}
          </span>
        </div>
        <span className="text-xs text-slate-500">{formatRelativeDate(bug.created_at)}</span>
      </div>

      <Link
        to={`/bugs/${bug.id}`}
        className="mt-3 flex items-start gap-2.5 font-display text-base font-bold text-white transition hover:text-pink-300"
      >
        <Bug className="mt-0.5 h-4 w-4 shrink-0 text-pink-400" />
        <span>{bug.title}</span>
      </Link>

      <p className="mt-2 line-clamp-2 text-sm text-slate-300">{bug.description}</p>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
        <span>
          Reported by <strong className="text-slate-200">@{bug.author_username || 'user'}</strong>
        </span>
        <Link
          to={`/bugs/${bug.id}`}
          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white"
        >
          <MessageSquare className="h-3.5 w-3.5 text-violet-400" />
          {bug.comments_count} replies
        </Link>
      </div>
    </article>
  );
};
