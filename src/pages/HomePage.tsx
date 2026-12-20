import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bug,
  CheckCircle2,
  Code2,
  Compass,
  Flame,
  Lightbulb,
  Rocket,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { AnnouncementTicker } from '../components/AnnouncementTicker';
import { BugCard } from '../components/BugCard';
import { PlatformLogo } from '../components/PlatformLogo';
import { RequirementCard } from '../components/RequirementCard';
import { useData } from '../context/DataContext';

export const HomePage: React.FC = () => {
  const { platforms, requirements, bugs, contributors } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const quickMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return platforms
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [platforms, searchQuery]);

  const trendingPlatforms = useMemo(
    () => platforms.filter((p) => p.is_trending).slice(0, 6),
    [platforms],
  );

  const popularRequirements = useMemo(
    () => [...requirements].sort((a, b) => b.score - a.score).slice(0, 4),
    [requirements],
  );

  const recentBugs = useMemo(() => bugs.slice(0, 3), [bugs]);

  const topContributors = useMemo(
    () => [...contributors].sort((a, b) => b.reputation_points - a.reputation_points).slice(0, 4),
    [contributors],
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/explore${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  return (
    <div className="overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative bg-grid-pattern pb-20 pt-14 sm:pt-20 lg:pb-28">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[130px]" />
        <div className="pointer-events-none absolute right-0 top-28 h-72 w-72 rounded-full bg-pink-500/15 blur-[110px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-200">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                <span>Community-Driven Product Improvement Marketplace</span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Make Every Digital <span className="gradient-text">Experience Better.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                ImproveX connects everyday users, testers, and product engineers in one transparent
                hub. Report bugs, write candid reviews, propose high-impact features, vote on what
                matters most, and earn community recognition.
              </p>

              {/* Hero Search Bar */}
              <form onSubmit={handleSearchSubmit} className="relative mt-8 max-w-xl">
                <div className="gradient-border flex items-center rounded-2xl bg-[#090b1d]/95 p-1.5 shadow-2xl shadow-violet-950/50">
                  <Search className="ml-3.5 h-5 w-5 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search apps & websites (e.g. YouTube, Notion, ChatGPT, GitHub)..."
                    className="w-full bg-transparent px-3 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none sm:text-base"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    Search
                  </button>
                </div>

                {quickMatches.length > 0 && (
                  <div className="glass-panel absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl p-2 shadow-2xl">
                    {quickMatches.map((plat) => (
                      <Link
                        key={plat.id}
                        to={`/platforms/${plat.slug}`}
                        className="flex items-center justify-between rounded-xl px-3 py-2.5 transition hover:bg-white/10"
                      >
                        <div className="flex items-center gap-3">
                          <PlatformLogo
                            name={plat.name}
                            logoUrl={plat.logo_url}
                            brandColor={plat.brand_color}
                            size="sm"
                          />
                          <div>
                            <p className="text-sm font-semibold text-white">{plat.name}</p>
                            <p className="text-xs text-slate-400">{plat.category}</p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-cyan-300" />
                      </Link>
                    ))}
                  </div>
                )}
              </form>

              {/* Hero CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-violet-600/25 transition hover:scale-[1.02] hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  Explore Platforms
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-white/10"
                >
                  <Users className="h-4 w-4 text-cyan-300" />
                  Join Community
                </Link>
              </div>
            </motion.div>

            {/* Animated Visual Card Cluster */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="relative lg:col-span-5"
            >
              <div className="glass-panel relative rounded-3xl p-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                      Live Improvement Pulse
                    </span>
                  </div>
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                    {platforms.length} Platforms Tracked
                  </span>
                </div>

                <div className="mt-5 space-y-3.5">
                  {popularRequirements.slice(0, 3).map((item, index) => (
                    <Link
                      key={item.id}
                      to={`/requirements/${item.id}`}
                      className="block rounded-2xl border border-white/10 bg-[#08091b]/90 p-3.5 transition hover:border-violet-400/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-cyan-300">
                          {item.platform_name}
                        </span>
                        <span className="font-mono text-xs font-bold text-fuchsia-300">
                          ▲ {item.score} votes
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Status: {item.status}</span>
                        <span>#{index + 1} Trending Idea</span>
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3 text-center">
                  <div>
                    <p className="font-display text-lg font-extrabold text-white">
                      {requirements.length}+
                    </p>
                    <p className="text-[11px] text-slate-400">Ideas</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-extrabold text-pink-400">
                      {bugs.length}+
                    </p>
                    <p className="text-[11px] text-slate-400">Bug Reports</p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-extrabold text-cyan-300">100%</p>
                    <p className="text-[11px] text-slate-400">Community Led</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ANNOUNCEMENT TICKER */}
      <AnnouncementTicker />

      {/* TRENDING PLATFORMS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-fuchsia-400">
              <Flame className="h-4 w-4" />
              High Community Velocity
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Trending Platforms
            </h2>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-white"
          >
            View all platforms <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trendingPlatforms.map((plat) => (
            <Link
              key={plat.id}
              to={`/platforms/${plat.slug}`}
              className="glass-panel glass-card-hover group rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <PlatformLogo
                    name={plat.name}
                    logoUrl={plat.logo_url}
                    brandColor={plat.brand_color}
                    size="md"
                  />
                  <div>
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-cyan-300">
                      {plat.name}
                    </h3>
                    <span className="text-xs text-slate-400">{plat.category}</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {plat.average_rating}
                </span>
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-slate-300">{plat.description}</p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center text-xs">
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
      </section>

      {/* POPULAR REQUIREMENTS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <TrendingUp className="h-4 w-4" />
              Most Voted Feature Ideas
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Popular Requirements
            </h2>
          </div>
          <Link
            to="/requirements"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-white"
          >
            Open Requirement Marketplace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {popularRequirements.map((req) => (
            <RequirementCard key={req.id} requirement={req} />
          ))}
        </div>
      </section>

      {/* RECENTLY REPORTED BUGS & TOP CONTRIBUTORS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Bugs */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bug className="h-5 w-5 text-pink-400" />
                <h2 className="font-display text-2xl font-bold text-white">
                  Recently Reported Bugs
                </h2>
              </div>
              <Link to="/explore" className="text-xs font-semibold text-cyan-300 hover:underline">
                Report a bug →
              </Link>
            </div>
            <div className="mt-6 space-y-4">
              {recentBugs.map((bug) => (
                <BugCard key={bug.id} bug={bug} />
              ))}
            </div>
          </div>

          {/* Top Contributors */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-400" />
                <h2 className="font-display text-2xl font-bold text-white">Top Contributors</h2>
              </div>
              <Link
                to="/leaderboard"
                className="text-xs font-semibold text-cyan-300 hover:underline"
              >
                Full Leaderboard →
              </Link>
            </div>

            <div className="glass-panel mt-6 divide-y divide-white/10 rounded-2xl p-2">
              {topContributors.map((person, idx) => (
                <div key={person.id} className="flex items-center justify-between gap-3 p-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 font-mono text-xs font-bold text-fuchsia-300">
                      #{idx + 1}
                    </span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600/50 to-pink-600/50 text-xs font-bold text-white">
                      {person.full_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{person.full_name}</p>
                      <p className="text-xs text-slate-400">
                        @{person.username} • {person.role}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-sm font-bold text-cyan-300">
                      {person.reputation_points.toLocaleString()}
                    </span>
                    <span className="block text-[10px] text-slate-400">REP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IMPROVEX WORKS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            How ImproveX Works
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-400">
            Turn everyday friction into structured engineering insights in three collaborative steps.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Search,
              title: '1. Discover & Test',
              desc: 'Pick any listed app or website, review community sentiment, and inspect open bugs or feature threads.',
              color: 'text-cyan-300',
            },
            {
              icon: Lightbulb,
              title: '2. Report & Propose',
              desc: 'Submit reproducible bug reports, honest 1–5 star reviews, or structured improvement requirements.',
              color: 'text-fuchsia-300',
            },
            {
              icon: Rocket,
              title: '3. Vote & Earn Recognition',
              desc: 'Community upvotes push high-impact ideas to the top where builders review, ship, and award demo credits.',
              color: 'text-violet-300',
            },
          ].map((step) => (
            <div key={step.title} className="glass-panel rounded-3xl p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                <step.icon className={`h-6 w-6 ${step.color}`} />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* WHY DEVELOPERS SHOULD JOIN */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-panel gradient-border rounded-3xl p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <Code2 className="h-3.5 w-3.5" />
                For Engineering & Product Teams
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
                Why Developers & Companies Join ImproveX
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                Stop guessing what users actually struggle with. Discover prioritized requirements
                backed by real community votes, engage directly with power testers, update roadmap
                statuses, and incentivize valuable specs with demo recognition credits.
              </p>

              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  'Prioritized feature requests by net community score',
                  'Structured bug reproduction steps & screenshots',
                  'Verified Developer Reply badges on discussions',
                  'Simulated demo reward offers to spotlight key ideas',
                ].map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-5 lg:items-end">
              <Link
                to="/developer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110 sm:w-auto"
              >
                Open Developer Console <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 sm:w-auto"
              >
                Create Developer Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
          Ready to Shape the Next Generation of Software?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
          Explore 16+ major platforms, share your first improvement requirement, and climb the
          contributor leaderboard.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link
            to="/explore"
            className="rounded-2xl bg-gradient-to-r from-violet-600 to-pink-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-pink-600/20 transition hover:brightness-110"
          >
            Start Exploring Now
          </Link>
          <Link
            to="/requirements"
            className="rounded-2xl border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10"
          >
            Browse Ideas Marketplace
          </Link>
        </div>
      </section>
    </div>
  );
};
