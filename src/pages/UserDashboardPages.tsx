import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Bug,
  CheckCheck,
  Coins,
  Lightbulb,
  MessageSquareHeart,
  ThumbsUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BugCard } from '../components/BugCard';
import { RequirementCard } from '../components/RequirementCard';
import { StarRating } from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { formatDemoUsd, formatRelativeDate } from '../utils/formatters';

export const DashboardOverviewPage: React.FC = () => {
  const { profile } = useAuth();
  const { bugs, reviews, requirements, rewardTransactions } = useData();

  const myBugs = bugs.filter((b) => b.author_id === profile?.id);
  const myReviews = reviews.filter((r) => r.author_id === profile?.id);
  const myReqs = requirements.filter((q) => q.author_id === profile?.id);
  const votesReceived = myReqs.reduce((sum, r) => sum + Math.max(0, r.upvotes_count), 0);
  const totalContributions = myBugs.length + myReviews.length + myReqs.length;
  const approvedCredits = rewardTransactions
    .filter((t) => t.user_id === profile?.id && t.status === 'Approved')
    .reduce((sum, t) => sum + t.amount_usd, 0);

  const stats = [
    { label: 'Total Contributions', value: totalContributions, icon: Award, color: 'text-cyan-300' },
    { label: 'Bugs Reported', value: myBugs.length, icon: Bug, color: 'text-pink-400' },
    { label: 'Reviews Written', value: myReviews.length, icon: MessageSquareHeart, color: 'text-amber-300' },
    { label: 'Requirements Submitted', value: myReqs.length, icon: Lightbulb, color: 'text-violet-300' },
    { label: 'Votes Received', value: votesReceived, icon: ThumbsUp, color: 'text-fuchsia-300' },
    { label: 'Reputation Points', value: profile?.reputation_points ?? 0, icon: Award, color: 'text-emerald-300' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-white">
            Contributor Overview
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track your submissions, community impact, and simulated demo reward credits.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-[#08091b] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{s.label}</span>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-white">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
            <div className="flex items-center gap-3">
              <Coins className="h-6 w-6 text-emerald-300" />
              <div>
                <p className="text-sm font-bold text-white">
                  Approved Demo Credits: {formatDemoUsd(approvedCredits)}
                </p>
                <p className="text-xs text-emerald-200/80">
                  Simulated non-cash recognition credits only (non-withdrawable).
                </p>
              </div>
            </div>
            <Link
              to="/dashboard/rewards"
              className="rounded-xl bg-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
            >
              View Ledger →
            </Link>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Recent Submissions</h2>
            <Link to="/add-requirement" className="text-xs font-semibold text-cyan-300 hover:underline">
              + Propose Idea
            </Link>
          </div>
          <div className="mt-4 space-y-4">
            {myReqs.length === 0 ? (
              <p className="text-sm text-slate-400">
                You have not submitted any requirements yet.
              </p>
            ) : (
              myReqs.slice(0, 3).map((req) => <RequirementCard key={req.id} requirement={req} />)
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const MyBugsPage: React.FC = () => {
  const { profile } = useAuth();
  const { bugs } = useData();
  const myBugs = bugs.filter((b) => b.author_id === profile?.id);

  return (
    <DashboardLayout>
      <div className="glass-panel rounded-3xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold text-white">My Bug Reports</h1>
          <Link
            to="/report-bug"
            className="rounded-xl bg-pink-600 px-4 py-2 text-xs font-semibold text-white"
          >
            + Report Bug
          </Link>
        </div>
        {myBugs.length === 0 ? (
          <p className="text-sm text-slate-400">You have not reported any bugs yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myBugs.map((bug) => (
              <BugCard key={bug.id} bug={bug} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const MyReviewsPage: React.FC = () => {
  const { profile } = useAuth();
  const { reviews } = useData();
  const myReviews = reviews.filter((r) => r.author_id === profile?.id);

  return (
    <DashboardLayout>
      <div className="glass-panel rounded-3xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold text-white">My Reviews</h1>
          <Link
            to="/explore"
            className="rounded-xl bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-300"
          >
            Browse Platforms to Review
          </Link>
        </div>
        {myReviews.length === 0 ? (
          <p className="text-sm text-slate-400">You have not written any platform reviews yet.</p>
        ) : (
          <div className="space-y-4">
            {myReviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl border border-white/10 bg-[#08091b] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                      {rev.platform_name}
                    </span>
                    <StarRating rating={rev.rating} />
                  </div>
                  <span className="text-xs text-slate-500">
                    {formatRelativeDate(rev.created_at)}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-white">{rev.title}</h3>
                <p className="mt-1 text-sm text-slate-300">{rev.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const MyRequirementsPage: React.FC = () => {
  const { profile } = useAuth();
  const { requirements } = useData();
  const myReqs = requirements.filter((r) => r.author_id === profile?.id);

  return (
    <DashboardLayout>
      <div className="glass-panel rounded-3xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold text-white">My Requirements</h1>
          <Link
            to="/add-requirement"
            className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            + Add Requirement
          </Link>
        </div>
        {myReqs.length === 0 ? (
          <p className="text-sm text-slate-400">You have not proposed any requirements yet.</p>
        ) : (
          <div className="space-y-4">
            {myReqs.map((req) => (
              <RequirementCard key={req.id} requirement={req} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const SavedIdeasPage: React.FC = () => {
  const { requirements, savedIds } = useData();
  const savedList = useMemo(
    () => requirements.filter((r) => savedIds.includes(r.id)),
    [requirements, savedIds],
  );

  return (
    <DashboardLayout>
      <div className="glass-panel rounded-3xl p-6">
        <h1 className="mb-6 font-display text-2xl font-bold text-white">Saved Ideas</h1>
        {savedList.length === 0 ? (
          <p className="text-sm text-slate-400">
            No saved ideas yet. Bookmark requirements from the marketplace to track them here.
          </p>
        ) : (
          <div className="space-y-4">
            {savedList.map((req) => (
              <RequirementCard key={req.id} requirement={req} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const NotificationsPage: React.FC = () => {
  const { profile } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useData();
  const myNotifs = notifications.filter((n) => n.user_id === profile?.id);

  return (
    <DashboardLayout>
      <div className="glass-panel rounded-3xl p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-cyan-400" />
            <h1 className="font-display text-2xl font-bold text-white">Notifications</h1>
          </div>
          {myNotifs.some((n) => !n.is_read) && (
            <button
              type="button"
              onClick={() => markAllNotificationsRead()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-white/10"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          )}
        </div>

        {myNotifs.length === 0 ? (
          <p className="text-sm text-slate-400">You are all caught up.</p>
        ) : (
          <div className="space-y-3">
            {myNotifs.map((n) => (
              <div
                key={n.id}
                className={`rounded-2xl border p-4 transition ${
                  n.is_read
                    ? 'border-white/10 bg-[#08091b]/60'
                    : 'border-violet-400/40 bg-violet-500/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-white">{n.title}</p>
                    <p className="mt-1 text-xs text-slate-300">{n.message}</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                      <span>{formatRelativeDate(n.created_at)}</span>
                      {n.link && (
                        <Link to={n.link} className="font-semibold text-cyan-300 hover:underline">
                          Open →
                        </Link>
                      )}
                    </div>
                  </div>
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const ProfileSettingsPage: React.FC = () => {
  const { profile, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [companyName, setCompanyName] = useState(profile?.company_name || '');
  const [website, setWebsite] = useState(profile?.website || '');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    const res = await updateProfile({
      full_name: fullName.trim(),
      username: username.trim().toLowerCase(),
      bio: bio.trim(),
      company_name: companyName.trim() || null,
      website: website.trim() || null,
    });
    setSaving(false);
    if (res.error) setError(res.error);
    else setSavedMsg('Profile settings saved.');
  };

  return (
    <DashboardLayout>
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-white">Profile Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your public contributor identity and developer profile details.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}
        {savedMsg && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Company / Studio (Optional)
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Website (Optional)
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};
