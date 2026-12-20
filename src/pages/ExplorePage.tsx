import React, { useMemo, useState } from 'react';
import { Flame, Search, SlidersHorizontal, Star } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlatformLogo } from '../components/PlatformLogo';
import { useData } from '../context/DataContext';
import { PLATFORM_CATEGORIES } from '../data/platforms';
import { cn } from '../utils/formatters';

export const ExplorePage: React.FC = () => {
  const { platforms } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [trendingOnly, setTrendingOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return platforms.filter((p) => {
      if (trendingOnly && !p.is_trending) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [platforms, query, selectedCategory, trendingOnly]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Platform Directory
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Explore Platforms
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Select any application or website to report bugs, share reviews, or propose new
            product requirements. ImproveX is an independent community feedback hub.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTrendingOnly((v) => !v)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition',
              trendingOnly
                ? 'border-fuchsia-400/50 bg-fuchsia-500/20 text-fuchsia-200'
                : 'border-white/10 bg-white/5 text-slate-300 hover:text-white',
            )}
          >
            <Flame className="h-4 w-4 text-fuchsia-400" />
            Trending Only
          </button>
        </div>
      </div>

      {/* Search & Category Filters */}
      <div className="mt-8 space-y-4">
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search by platform name, category, or keyword..."
            className="w-full rounded-2xl border border-white/10 bg-[#090b1d] py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="mr-1 h-4 w-4 text-slate-400" />
          {PLATFORM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'rounded-xl px-3.5 py-1.5 text-xs font-semibold transition',
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white shadow-md shadow-violet-600/25'
                  : 'border border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Platform Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel mt-10 rounded-3xl p-12 text-center">
          <p className="font-display text-lg font-bold text-white">No matching platforms found</p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search query or switching category filters.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((plat) => (
            <Link
              key={plat.id}
              to={`/platforms/${plat.slug}`}
              className="glass-panel glass-card-hover group flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <PlatformLogo
                    name={plat.name}
                    logoUrl={plat.logo_url}
                    brandColor={plat.brand_color}
                    size="md"
                  />
                  <div className="flex flex-col items-end gap-1">
                    {plat.is_trending && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-300">
                        <Flame className="h-3 w-3" /> Trending
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {plat.average_rating}
                    </span>
                  </div>
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-white group-hover:text-cyan-300">
                  {plat.name}
                </h2>
                <span className="text-xs font-medium text-violet-300">{plat.category}</span>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                  {plat.description}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center text-[11px]">
                <div>
                  <span className="block font-bold text-white">{plat.requirement_count}</span>
                  <span className="text-slate-400">Ideas</span>
                </div>
                <div>
                  <span className="block font-bold text-pink-300">{plat.bug_count}</span>
                  <span className="text-slate-400">Bugs</span>
                </div>
                <div>
                  <span className="block font-bold text-cyan-300">{plat.review_count}</span>
                  <span className="text-slate-400">Reviews</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
