import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Code2,
  Coins,
  MessageSquare,
  Search,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import type { RequirementStatus } from '../types';
import { cn, formatDemoUsd, REQUIREMENT_STATUS_COLORS } from '../utils/formatters';

const STATUS_OPTIONS: RequirementStatus[] = [
  'New',
  'Under Review',
  'Accepted',
  'In Development',
  'Implemented',
  'Declined',
];

export const DeveloperDashboardPage: React.FC = () => {
  const { profile, signInPreviewDemo, isSupabaseReady } = useAuth();
  const {
    platforms,
    requirements,
    contributors,
    reviews,
    rewardOffers,
    updateRequirementStatus,
    createRewardOffer,
    awardDemoCredit,
  } = useData();

  const [query, setQuery] = useState('');
  const [platformSlug, setPlatformSlug] = useState('all');
  const [activeSection, setActiveSection] = useState<'ideas' | 'offers' | 'contributors' | 'feedback'>('ideas');

  // Create offer modal / inline state
  const [selectedReqId, setSelectedReqId] = useState(requirements[0]?.id || '');
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerAmount, setOfferAmount] = useState('200');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const isAuthorizedDev =
    profile && ['developer', 'company', 'admin'].includes(profile.role);

  const filteredReqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requirements
      .filter((r) => {
        if (platformSlug !== 'all' && r.platform_slug !== platformSlug) return false;
        if (!q) return true;
        return (
          r.title.toLowerCase().includes(q) ||
          r.detailed_explanation.toLowerCase().includes(q) ||
          (r.platform_name || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.score - a.score);
  }, [requirements, query, platformSlug]);

  const handleStatusChange = async (reqId: string, status: RequirementStatus) => {
    const res = await updateRequirementStatus(reqId, status);
    setFeedbackMsg(res.error ? res.error : `Updated status to "${status}".`);
  };

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const req = requirements.find((r) => r.id === selectedReqId);
    if (!req) return;
    const amountNum = Number(offerAmount);
    if (!Number.isFinite(amountNum) || amountNum <= 0 || amountNum > 50000) {
      setFeedbackMsg('Enter a valid demo reward amount between $1 and $50,000.');
      return;
    }
    const res = await createRewardOffer({
      requirementId: req.id,
      platformId: req.platform_id,
      title: offerTitle,
      description: offerDesc,
      amountUsd: amountNum,
    });
    if (res.error) {
      setFeedbackMsg(res.error);
    } else {
      setFeedbackMsg('Simulated demo reward offer created!');
      setOfferTitle('');
      setOfferDesc('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              <Code2 className="h-3.5 w-3.5" />
              Developer & Company Console
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-white">
              Discover High-Impact Community Ideas
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Analyze prioritized feature requests, engage directly with contributors, update
              implementation statuses, and sponsor non-cash demo recognition credits.
            </p>
          </div>

          {!isAuthorizedDev && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-100 lg:max-w-sm">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <ShieldAlert className="h-4 w-4" />
                Developer Account Required for Edits
              </div>
              <p className="mt-1">
                Sign in with a Developer or Company account to update statuses or post demo reward
                offers.
              </p>
              {!isSupabaseReady ? (
                <button
                  type="button"
                  onClick={() => signInPreviewDemo('developer')}
                  className="mt-2.5 rounded-xl bg-cyan-500/20 px-3 py-1.5 font-semibold text-cyan-200 hover:bg-cyan-500/30"
                >
                  Switch to Developer Preview
                </button>
              ) : (
                <Link
                  to="/register"
                  className="mt-2.5 inline-block font-semibold text-cyan-300 underline"
                >
                  Create Developer Account →
                </Link>
              )}
            </div>
          )}
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Note: ImproveX is an independent community feedback marketplace and does not imply official
          affiliation with any listed platform.
        </p>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
          {[
            { id: 'ideas', label: 'Prioritized Requirements', icon: Code2 },
            { id: 'offers', label: 'Create & Manage Demo Offers', icon: Coins },
            { id: 'contributors', label: 'Top Contributors', icon: Users },
            { id: 'feedback', label: 'Community Reviews', icon: MessageSquare },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as typeof activeSection)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition',
                activeSection === tab.id
                  ? 'bg-gradient-to-r from-cyan-500 to-violet-600 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10',
              )}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {feedbackMsg && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs text-cyan-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* SECTION 1: DISCOVER & UPDATE REQUIREMENTS */}
      {activeSection === 'ideas' && (
        <div className="mt-6 space-y-4">
          <div className="glass-panel grid gap-4 rounded-2xl p-4 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ideas by keyword, solution, or platform..."
                className="w-full rounded-xl border border-white/10 bg-[#070817] py-2.5 pl-10 pr-4 text-sm text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={platformSlug}
                onChange={(e) => setPlatformSlug(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="all">All Platforms</option>
                {platforms.map((p) => (
                  <option key={p.id} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {filteredReqs.map((req) => (
              <div key={req.id} className="glass-panel rounded-2xl p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                        {req.platform_name}
                      </span>
                      <span
                        className={cn(
                          'rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold',
                          REQUIREMENT_STATUS_COLORS[req.status],
                        )}
                      >
                        {req.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-fuchsia-300">
                        ▲ {req.score} score
                      </span>
                    </div>
                    <Link
                      to={`/requirements/${req.id}`}
                      className="mt-2 block font-display text-lg font-bold text-white hover:text-cyan-300"
                    >
                      {req.title}
                    </Link>
                    <p className="mt-1 text-sm text-slate-300">{req.detailed_explanation}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <span>Author: @{req.author_username}</span>
                      <Link
                        to={`/requirements/${req.id}`}
                        className="font-semibold text-cyan-300 hover:underline"
                      >
                        Open Discussion ({req.comments_count}) →
                      </Link>
                    </div>
                  </div>

                  {isAuthorizedDev && (
                    <div className="shrink-0">
                      <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                        Update Status
                      </label>
                      <select
                        value={req.status}
                        onChange={(e) =>
                          handleStatusChange(req.id, e.target.value as RequirementStatus)
                        }
                        className="rounded-xl border border-violet-500/30 bg-[#08091b] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: REWARD OFFERS */}
      {activeSection === 'offers' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-white">
              Create Simulated Demo Reward Offer
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Non-cash, non-withdrawable demo recognition credits only.
            </p>

            <form onSubmit={handleCreateOffer} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Target Requirement
                </label>
                <select
                  value={selectedReqId}
                  onChange={(e) => setSelectedReqId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#070817] px-3 py-2.5 text-xs text-white"
                >
                  {requirements.map((r) => (
                    <option key={r.id} value={r.id}>
                      [{r.platform_name}] {r.title.slice(0, 55)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Offer Title
                </label>
                <input
                  type="text"
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  placeholder="e.g. Architecture Spec Recognition Credit"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Criteria Description
                </label>
                <textarea
                  rows={3}
                  value={offerDesc}
                  onChange={(e) => setOfferDesc(e.target.value)}
                  placeholder="Explain what qualifies a contributor for this demo credit..."
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Demo Credit Amount (USD)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                disabled={!isAuthorizedDev}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-600 py-2.5 text-sm font-bold text-white disabled:opacity-40"
              >
                Publish Demo Offer
              </button>
            </form>
          </div>

          <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-white">Active Demo Offers</h2>
            <div className="mt-4 space-y-3">
              {rewardOffers.map((offer) => {
                const req = requirements.find((r) => r.id === offer.requirement_id);
                return (
                  <div
                    key={offer.id}
                    className="rounded-2xl border border-white/10 bg-[#08091b] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold text-cyan-300">
                          {offer.platform_name} • {offer.status}
                        </span>
                        <h3 className="mt-1 font-display text-sm font-bold text-white">
                          {offer.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">{offer.description}</p>
                      </div>
                      <span className="font-mono text-base font-extrabold text-emerald-300">
                        {formatDemoUsd(offer.amount_usd)}
                      </span>
                    </div>

                    {isAuthorizedDev && offer.status === 'Open' && req && (
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await awardDemoCredit({
                              offerId: offer.id,
                              recipientUserId: req.author_id,
                              requirementId: req.id,
                              platformName: offer.platform_name || 'Platform',
                              requirementTitle: req.title,
                              amountUsd: offer.amount_usd,
                            });
                            setFeedbackMsg(
                              res.error
                                ? res.error
                                : `Awarded ${formatDemoUsd(offer.amount_usd)} demo credit to @${req.author_username}!`,
                            );
                          }}
                          className="rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                        >
                          Award Demo Credit to @{req.author_username}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: CONTRIBUTORS */}
      {activeSection === 'contributors' && (
        <div className="glass-panel mt-6 grid gap-4 rounded-3xl p-6 sm:grid-cols-2 lg:grid-cols-3">
          {contributors.map((person) => (
            <div key={person.id} className="rounded-2xl border border-white/10 bg-[#08091b] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-pink-600 text-sm font-bold text-white">
                  {person.full_name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-white">{person.full_name}</p>
                  <p className="text-xs text-slate-400">
                    @{person.username} • {person.role}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {person.bio || 'Active ImproveX community contributor.'}
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <Award className="h-4 w-4 text-amber-400" />
                {person.reputation_points.toLocaleString()} Reputation Points
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 4: COMMUNITY FEEDBACK */}
      {activeSection === 'feedback' && (
        <div className="glass-panel mt-6 space-y-4 rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold text-white">
            Recent Community Reviews
          </h2>
          {reviews.map((rev) => (
            <div key={rev.id} className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300">{rev.platform_name}</span>
                <span className="font-semibold text-amber-300">{rev.rating} / 5 ★</span>
              </div>
              <p className="mt-1 font-display text-sm font-bold text-white">{rev.title}</p>
              <p className="mt-1 text-xs text-slate-300">{rev.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
