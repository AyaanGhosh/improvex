import React, { useState } from 'react';
import { Bug, Flag, ShieldAlert } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CommentThread } from '../components/CommentThread';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { BugStatus } from '../types';
import { BUG_STATUS_COLORS, cn, formatRelativeDate } from '../utils/formatters';

const BUG_STATUSES: BugStatus[] = [
  'Submitted',
  'Under Review',
  'Confirmed',
  'In Progress',
  'Resolved',
  'Closed',
];

export const BugDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const { bugs, updateBugStatus, flagContent } = useData();
  const [notice, setNotice] = useState<string | null>(null);

  const bug = bugs.find((b) => b.id === id);

  if (!bug) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-8">
          <h1 className="font-display text-2xl font-bold text-white">Bug Report Not Found</h1>
          <Link to="/explore" className="mt-4 inline-block text-sm text-cyan-300 hover:underline">
            Explore Platforms
          </Link>
        </div>
      </div>
    );
  }

  const canManageStatus =
    profile && ['developer', 'company', 'admin'].includes(profile.role);

  const handleStatusChange = async (status: BugStatus) => {
    const res = await updateBugStatus(bug.id, status);
    setNotice(res.error ? res.error : `Status updated to "${status}".`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <Link
          to={bug.platform_slug ? `/platforms/${bug.platform_slug}` : '/explore'}
          className="text-cyan-300 hover:underline"
        >
          ← Back to {bug.platform_name || 'Platform'}
        </Link>
        {profile && (
          <button
            type="button"
            onClick={async () => {
              await flagContent({
                targetType: 'bug',
                targetId: bug.id,
                targetTitle: bug.title,
                reason: 'Flagged by user for moderation review',
              });
              setNotice('Report sent to moderation queue.');
            }}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-300"
          >
            <Flag className="h-3.5 w-3.5" /> Flag Report
          </button>
        )}
      </div>

      <article className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-cyan-300">
              {bug.platform_name}
            </span>
            <span
              className={cn(
                'rounded-lg border px-3 py-1 text-xs font-semibold',
                BUG_STATUS_COLORS[bug.status],
              )}
            >
              {bug.status}
            </span>
            <span className="rounded-lg bg-pink-500/15 px-3 py-1 text-xs font-semibold text-pink-300">
              Severity: {bug.severity}
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Reported {formatRelativeDate(bug.created_at)} by @{bug.author_username}
          </span>
        </div>

        <h1 className="mt-4 flex items-start gap-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
          <Bug className="mt-1 h-7 w-7 shrink-0 text-pink-400" />
          <span>{bug.title}</span>
        </h1>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-200">
          {bug.description}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
              Expected Behaviour
            </h2>
            <p className="mt-2 text-sm text-slate-300">{bug.expected_behaviour}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-rose-300">
              Actual Behaviour
            </h2>
            <p className="mt-2 text-sm text-slate-300">{bug.actual_behaviour}</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-[#08091b] p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Steps to Reproduce
          </h2>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-slate-300">
            {bug.steps_to_reproduce}
          </pre>
        </div>

        {bug.screenshot_url && (
          <div className="mt-5">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Attached Screenshot
            </h2>
            <img
              src={bug.screenshot_url}
              alt="Bug attachment"
              className="max-h-96 rounded-2xl border border-white/10 object-contain"
            />
          </div>
        )}

        {canManageStatus && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-200">
              <ShieldAlert className="h-4 w-4 text-cyan-300" />
              Developer / Moderator Status Control
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BUG_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleStatusChange(st)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-semibold transition',
                    bug.status === st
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

        {notice && (
          <p className="mt-4 text-xs font-medium text-cyan-300">{notice}</p>
        )}
      </article>

      <CommentThread targetType="bug" targetId={bug.id} />
    </div>
  );
};
