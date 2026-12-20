import React, { useMemo, useState } from 'react';
import { Flame, MessageSquare, Plus, Search, Sparkles, TrendingUp } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { RequirementCard } from '../components/RequirementCard';
import { useData } from '../context/DataContext';
import type { RequirementStatus } from '../types';
import { cn } from '../utils/formatters';

type SortMode = 'popular' | 'discussed' | 'newest' | 'trending';

const STATUSES: Array<'All' | RequirementStatus> = [
  'All',
  'New',
  'Under Review',
  'Accepted',
  'In Development',
  'Implemented',
  'Declined',
];

export const RequirementsMarketplacePage: React.FC = () => {
  const { platforms, requirements } = useData();
  const [searchParams] = useSearchParams();
  const initialSort = (searchParams.get('sort') as SortMode) || 'popular';
  const initialPlatform = searchParams.get('platform') || 'all';

  const [query, setQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState(initialPlatform);
  const [statusFilter, setStatusFilter] = useState<'All' | RequirementStatus>('All');
  const [sortBy, setSortBy] = useState<SortMode>(initialSort);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = requirements.filter((r) => {
      if (platformFilter !== 'all' && r.platform_slug !== platformFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.detailed_explanation.toLowerCase().includes(q) ||
        (r.platform_name || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.score - a.score;
      if (sortBy === 'discussed') return b.comments_count - a.comments_count;
      if (sortBy === 'trending') {
        const scoreA = (a.is_trending ? 1000 : 0) + a.score + a.comments_count * 4;
        const scoreB = (b.is_trending ? 1000 : 0) + b.score + b.comments_count * 4;
        return scoreB - scoreA;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [requirements, query, platformFilter, statusFilter, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-fuchsia-400">
            Requirement & Idea Marketplace
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Vote on Future Improvements
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Discover user-submitted product proposals, upvote the highest-impact specs, and track
            what builders are moving into development.
          </p>
        </div>

        <Link
          to="/add-requirement"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Submit Requirement
        </Link>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="glass-panel mt-8 space-y-4 rounded-3xl p-5">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search requirements by title, solution, or platform..."
              className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="all">All Platforms</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | RequirementStatus)}
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
          <span className="mr-1 text-xs font-semibold text-slate-400">Sort by:</span>
          {[
            { id: 'popular', label: 'Most Popular', icon: TrendingUp },
            { id: 'trending', label: 'Trending', icon: Flame },
            { id: 'discussed', label: 'Most Discussed', icon: MessageSquare },
            { id: 'newest', label: 'Newest', icon: Sparkles },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSortBy(opt.id as SortMode)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition',
                sortBy === opt.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10',
              )}
            >
              <opt.icon className="h-3.5 w-3.5" />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="mt-8 space-y-4">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center text-sm text-slate-400">
            No requirements match your filters. Try resetting platform or status filters.
          </div>
        ) : (
          filtered.map((req) => <RequirementCard key={req.id} requirement={req} />)
        )}
      </div>
    </div>
  );
};
