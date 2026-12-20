import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bug,
  ExternalLink,
  Lightbulb,
  ListChecks,
  MessageSquarePlus,
  PenLine,
  ShieldAlert,
  ThumbsUp,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { BugCard } from '../components/BugCard';
import { PlatformLogo } from '../components/PlatformLogo';
import { RequirementCard } from '../components/RequirementCard';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { cn, formatRelativeDate } from '../utils/formatters';

export const PlatformDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { profile } = useAuth();
  const { platforms, bugs, reviews, requirements, reviewHelpfulIds, toggleReviewHelpful } =
    useData();
  const [activeTab, setActiveTab] = useState<'requirements' | 'bugs' | 'reviews'>('requirements');

  const platform = platforms.find((p) => p.slug === slug);

  const platBugs = useMemo(
    () => bugs.filter((b) => b.platform_id === platform?.id),
    [bugs, platform?.id],
  );
  const platReviews = useMemo(
    () => reviews.filter((r) => r.platform_id === platform?.id),
    [reviews, platform?.id],
  );
  const platRequirements = useMemo(
    () =>
      requirements
        .filter((q) => q.platform_id === platform?.id)
        .sort((a, b) => b.score - a.score),
    [requirements, platform?.id],
  );

  if (!platform) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h1 className="font-display text-2xl font-bold text-white">Platform Not Found</h1>
          <p className="mt-2 text-sm text-slate-400">
            The requested platform could not be located in our directory.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-block rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Back to Explorer
          </Link>
        </div>
      </div>
    );
  }

  const actionCards = [
    {
      title: 'REPORT BUG',
      subtitle: 'Document reproducible issues & expected behavior',
      icon: Bug,
      to: `/platforms/${platform.slug}/report-bug`,
      gradient: 'from-rose-500/20 to-pink-500/10 border-pink-500/30 hover:border-pink-400',
      iconColor: 'text-pink-400',
    },
    {
      title: 'WRITE REVIEW',
      subtitle: 'Share a 1–5 star rating and detailed UX feedback',
      icon: PenLine,
      to: `/platforms/${platform.slug}/write-review`,
      gradient: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 hover:border-amber-400',
      iconColor: 'text-amber-400',
    },
    {
      title: 'ADD REQUIREMENT',
      subtitle: 'Propose a feature or improvement idea for voting',
      icon: Lightbulb,
      to: `/platforms/${platform.slug}/add-requirement`,
      gradient: 'from-violet-500/20 to-fuchsia-500/10 border-violet-500/30 hover:border-violet-400',
      iconColor: 'text-violet-300',
    },
    {
      title: 'VIEW REQUIREMENTS',
      subtitle: `Browse & vote on ${platform.requirement_count} community ideas`,
      icon: ListChecks,
      to: `/requirements?platform=${platform.slug}`,
      gradient: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 hover:border-cyan-400',
      iconColor: 'text-cyan-300',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Platform Hero Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <PlatformLogo
              name={platform.name}
              logoUrl={platform.logo_url}
              brandColor={platform.brand_color}
              size="xl"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-0.5 text-xs font-semibold text-violet-200">
                  {platform.category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-0.5 text-xs font-semibold text-cyan-300">
                  <Activity className="h-3.5 w-3.5" />
                  Activity Score: {platform.activity_score}/100
                </span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
                {platform.name}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">
                {platform.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <a
                  href={platform.website_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                >
                  Official Website <ExternalLink className="h-3 w-3" />
                </a>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                  ImproveX is independent and not affiliated with {platform.name}.
                </span>
              </div>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#08091b] px-4 py-3 text-center">
              <span className="block font-display text-xl font-extrabold text-white">
                {platform.bug_count}
              </span>
              <span className="text-[11px] text-slate-400">Bug Reports</span>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#08091b] px-4 py-3 text-center">
              <span className="block font-display text-xl font-extrabold text-amber-300">
                {platform.average_rating} ★
              </span>
              <span className="text-[11px] text-slate-400">{platform.review_count} Reviews</span>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#08091b] px-4 py-3 text-center sm:col-span-2 lg:col-span-2">
              <span className="block font-display text-xl font-extrabold text-cyan-300">
                {platform.requirement_count}
              </span>
              <span className="text-[11px] text-slate-400">Community Requirements</span>
            </div>
          </div>
        </div>
      </div>

      {/* FOUR PROMINENT ACTION CARDS */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {actionCards.map((card) => (
          <Link
            key={card.title}
            to={card.to}
            className={cn(
              'group rounded-2xl border bg-gradient-to-br p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl',
              card.gradient,
            )}
          >
            <div className="flex items-center justify-between">
              <card.icon className={cn('h-6 w-6', card.iconColor)} />
              <MessageSquarePlus className="h-4 w-4 text-slate-400 opacity-0 transition group-hover:opacity-100" />
            </div>
            <h2 className="mt-4 font-display text-sm font-extrabold tracking-wide text-white">
              {card.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">{card.subtitle}</p>
          </Link>
        ))}
      </section>

      {/* TABBED COMMUNITY FEED */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
          {[
            { id: 'requirements', label: `Requirements (${platRequirements.length})` },
            { id: 'bugs', label: `Bug Reports (${platBugs.length})` },
            { id: 'reviews', label: `Reviews (${platReviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-semibold transition',
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {activeTab === 'requirements' && (
            <div className="space-y-4">
              {platRequirements.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center">
                  <p className="text-sm text-slate-300">
                    No requirements posted for {platform.name} yet.
                  </p>
                  <Link
                    to={`/platforms/${platform.slug}/add-requirement`}
                    className="mt-4 inline-block rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Be the first to suggest an improvement
                  </Link>
                </div>
              ) : (
                platRequirements.map((req) => <RequirementCard key={req.id} requirement={req} />)
              )}
            </div>
          )}

          {activeTab === 'bugs' && (
            <div className="grid gap-4 md:grid-cols-2">
              {platBugs.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center md:col-span-2">
                  <p className="text-sm text-slate-300">
                    No bug reports logged for {platform.name} yet.
                  </p>
                </div>
              ) : (
                platBugs.map((bug) => <BugCard key={bug.id} bug={bug} />)
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <span className="font-display text-3xl font-extrabold text-white">
                      {platform.average_rating}
                    </span>
                    <span className="block text-xs text-slate-400">out of 5</span>
                  </div>
                  <div>
                    <StarRating rating={platform.average_rating} size="md" />
                    <p className="mt-1 text-xs text-slate-400">
                      Based on community ratings for {platform.name}
                    </p>
                  </div>
                </div>
                <Link
                  to={`/platforms/${platform.slug}/write-review`}
                  className="rounded-xl bg-amber-500/20 px-4 py-2 text-sm font-semibold text-amber-300 hover:bg-amber-500/30"
                >
                  Write a Review
                </Link>
              </div>

              {platReviews.length === 0 ? (
                <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                  No written reviews yet for {platform.name}.
                </div>
              ) : (
                platReviews.map((rev) => {
                  const voted = reviewHelpfulIds.includes(rev.id);
                  return (
                    <article key={rev.id} className="glass-panel rounded-2xl p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <StarRating rating={rev.rating} />
                          <h3 className="font-display text-base font-bold text-white">
                            {rev.title}
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500">
                          {formatRelativeDate(rev.created_at)}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                        {rev.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                        <span>
                          by <strong className="text-slate-200">@{rev.author_username}</strong>
                        </span>
                        <button
                          type="button"
                          disabled={!profile}
                          onClick={() => toggleReviewHelpful(rev.id)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 transition',
                            voted
                              ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300'
                              : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/10',
                            !profile && 'cursor-not-allowed opacity-60',
                          )}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          Helpful ({rev.helpful_count})
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
