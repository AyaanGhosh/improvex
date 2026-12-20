import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_BUGS,
  SEED_COMMENTS,
  SEED_CONTRIBUTORS,
  SEED_MODERATION_REPORTS,
  SEED_NOTIFICATIONS,
  SEED_REQUIREMENTS,
  SEED_REVIEWS,
  SEED_REWARD_OFFERS,
  SEED_REWARD_TRANSACTIONS,
} from '../data/mockData';
import { SEED_PLATFORMS } from '../data/platforms';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  AppNotification,
  BugReport,
  BugStatus,
  CommentItem,
  ModerationReport,
  Platform,
  Profile,
  Requirement,
  RequirementCategory,
  RequirementStatus,
  Review,
  RewardOffer,
  RewardTransaction,
} from '../types';
import { useAuth } from './AuthContext';

interface DataState {
  platforms: Platform[];
  bugs: BugReport[];
  reviews: Review[];
  requirements: Requirement[];
  comments: CommentItem[];
  notifications: AppNotification[];
  rewardOffers: RewardOffer[];
  rewardTransactions: RewardTransaction[];
  contributors: Profile[];
  moderationReports: ModerationReport[];
  savedIds: string[];
  reviewHelpfulIds: string[];
  userVotes: Record<string, 1 | -1>;
}

interface DataContextValue extends DataState {
  isLiveSupabase: boolean;
  loadingData: boolean;
  submitBugReport: (input: {
    platformId: string;
    title: string;
    description: string;
    stepsToReproduce: string;
    expectedBehaviour: string;
    actualBehaviour: string;
    severity: BugReport['severity'];
    screenshotFile?: File | null;
  }) => Promise<{ data?: BugReport; error?: string }>;
  updateBugStatus: (bugId: string, status: BugStatus) => Promise<{ error?: string }>;
  submitReview: (input: {
    platformId: string;
    rating: number;
    title: string;
    description: string;
  }) => Promise<{ data?: Review; error?: string }>;
  toggleReviewHelpful: (reviewId: string) => Promise<void>;
  submitRequirement: (input: {
    platformId: string;
    title: string;
    detailedExplanation: string;
    problemSolved: string;
    proposedSolution: string;
    expectedBenefits: string;
    category: RequirementCategory;
  }) => Promise<{ data?: Requirement; error?: string }>;
  voteRequirement: (requirementId: string, voteType: 1 | -1) => Promise<void>;
  toggleSaveRequirement: (requirementId: string) => Promise<void>;
  updateRequirementStatus: (requirementId: string, status: RequirementStatus) => Promise<{ error?: string }>;
  addComment: (input: {
    targetType: 'bug' | 'requirement' | 'review';
    targetId: string;
    body: string;
    parentId?: string | null;
  }) => Promise<{ error?: string }>;
  createRewardOffer: (input: {
    requirementId: string;
    platformId: string;
    title: string;
    description: string;
    amountUsd: number;
  }) => Promise<{ error?: string }>;
  awardDemoCredit: (input: {
    offerId: string;
    recipientUserId: string;
    requirementId: string;
    platformName: string;
    requirementTitle: string;
    amountUsd: number;
  }) => Promise<{ error?: string }>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  flagContent: (input: {
    targetType: ModerationReport['target_type'];
    targetId: string;
    targetTitle: string;
    reason: string;
  }) => Promise<{ error?: string }>;
  resolveModerationReport: (reportId: string, status: 'Resolved' | 'Dismissed') => Promise<void>;
  resetPreviewData: () => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);
const LOCAL_STATE_KEY = 'improvex2_local_store_v1';

function buildInitialState(): DataState {
  return {
    platforms: SEED_PLATFORMS,
    bugs: SEED_BUGS,
    reviews: SEED_REVIEWS,
    requirements: SEED_REQUIREMENTS,
    comments: SEED_COMMENTS,
    notifications: SEED_NOTIFICATIONS,
    rewardOffers: SEED_REWARD_OFFERS,
    rewardTransactions: SEED_REWARD_TRANSACTIONS,
    contributors: SEED_CONTRIBUTORS,
    moderationReports: SEED_MODERATION_REPORTS,
    savedIds: ['req-1', 'req-3'],
    reviewHelpfulIds: [],
    userVotes: {},
  };
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, isPreviewSession } = useAuth();
  const [state, setState] = useState<DataState>(() => {
    if (!isSupabaseConfigured) {
      const cached = localStorage.getItem(LOCAL_STATE_KEY);
      if (cached) {
        try {
          return JSON.parse(cached) as DataState;
        } catch {
          localStorage.removeItem(LOCAL_STATE_KEY);
        }
      }
    }
    return buildInitialState();
  });

  const [loadingData, setLoadingData] = useState(false);

  const isLiveSupabase = isSupabaseConfigured && !isPreviewSession;

  // Persist local preview store
  useEffect(() => {
    if (!isLiveSupabase) {
      localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
    }
  }, [state, isLiveSupabase]);

  // Hydrate from Supabase when configured
  const loadSupabaseData = useCallback(async () => {
    if (!supabase || !isLiveSupabase) return;
    setLoadingData(true);
    try {
      const [platRes, bugRes, revRes, reqRes, cmtRes, offerRes, contribRes] = await Promise.all([
        supabase.from('platforms').select('*').order('activity_score', { ascending: false }),
        supabase
          .from('bug_reports')
          .select('*, author:profiles(full_name, username, avatar_url), platform:platforms(slug, name)')
          .order('created_at', { ascending: false }),
        supabase
          .from('reviews')
          .select('*, author:profiles(full_name, username, avatar_url), platform:platforms(slug, name)')
          .order('created_at', { ascending: false }),
        supabase
          .from('requirements')
          .select('*, author:profiles(full_name, username, avatar_url), platform:platforms(slug, name)')
          .order('score', { ascending: false }),
        supabase
          .from('comments')
          .select('*, author:profiles(full_name, username, role)')
          .eq('is_moderated', false)
          .order('created_at', { ascending: true }),
        supabase
          .from('reward_offers')
          .select('*, dev:profiles(full_name, company_name), platform:platforms(name), req:requirements(title)')
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('*')
          .order('reputation_points', { ascending: false })
          .limit(20),
      ]);

      const rawBugs = (bugRes.data || []) as Array<Record<string, unknown>>;
      const rawRevs = (revRes.data || []) as Array<Record<string, unknown>>;
      const rawReqs = (reqRes.data || []) as Array<Record<string, unknown>>;
      const rawCmts = (cmtRes.data || []) as Array<Record<string, unknown>>;
      const rawOffers = (offerRes.data || []) as Array<Record<string, unknown>>;

      const mappedBugs: BugReport[] = rawBugs.map((b) => ({
        ...(b as unknown as BugReport),
        author_name: (b.author as { full_name?: string } | null)?.full_name ?? 'Contributor',
        author_username: (b.author as { username?: string } | null)?.username ?? 'user',
        platform_slug: (b.platform as { slug?: string } | null)?.slug,
        platform_name: (b.platform as { name?: string } | null)?.name,
        comments_count: rawCmts.filter((c) => c.target_type === 'bug' && c.target_id === b.id).length,
      }));

      const mappedReviews: Review[] = rawRevs.map((r) => ({
        ...(r as unknown as Review),
        author_name: (r.author as { full_name?: string } | null)?.full_name ?? 'Contributor',
        author_username: (r.author as { username?: string } | null)?.username ?? 'user',
        platform_slug: (r.platform as { slug?: string } | null)?.slug,
        platform_name: (r.platform as { name?: string } | null)?.name,
      }));

      const mappedOffers: RewardOffer[] = rawOffers.map((o) => ({
        ...(o as unknown as RewardOffer),
        developer_name: (o.dev as { full_name?: string } | null)?.full_name ?? 'Developer',
        company_name: (o.dev as { company_name?: string } | null)?.company_name ?? 'Studio',
        platform_name: (o.platform as { name?: string } | null)?.name,
        requirement_title: (o.req as { title?: string } | null)?.title,
        is_demo_credit: true,
      }));

      const mappedReqs: Requirement[] = rawReqs.map((q) => {
        const linkedOffer = mappedOffers.find((of) => of.requirement_id === q.id && of.status === 'Open');
        return {
          ...(q as unknown as Requirement),
          author_name: (q.author as { full_name?: string } | null)?.full_name ?? 'Contributor',
          author_username: (q.author as { username?: string } | null)?.username ?? 'user',
          platform_slug: (q.platform as { slug?: string } | null)?.slug,
          platform_name: (q.platform as { name?: string } | null)?.name,
          reward_offer_usd: linkedOffer ? Number(linkedOffer.amount_usd) : null,
        };
      });

      const mappedComments: CommentItem[] = rawCmts.map((c) => ({
        ...(c as unknown as CommentItem),
        author_name: (c.author as { full_name?: string } | null)?.full_name ?? 'Contributor',
        author_username: (c.author as { username?: string } | null)?.username ?? 'user',
        author_role: ((c.author as { role?: Profile['role'] } | null)?.role) ?? 'user',
      }));

      const mappedPlatforms: Platform[] = ((platRes.data as Platform[]) || SEED_PLATFORMS).map((p) => {
        const pBugs = mappedBugs.filter((b) => b.platform_id === p.id);
        const pRevs = mappedReviews.filter((r) => r.platform_id === p.id);
        const pReqs = mappedReqs.filter((q) => q.platform_id === p.id);
        const avg = pRevs.length
          ? Number((pRevs.reduce((acc, r) => acc + r.rating, 0) / pRevs.length).toFixed(1))
          : 0;
        return {
          ...p,
          bug_count: pBugs.length,
          review_count: pRevs.length,
          requirement_count: pReqs.length,
          average_rating: avg,
        };
      });

      // User-specific data if logged in
      const userVotes: Record<string, 1 | -1> = {};
      let savedIds: string[] = [];
      let reviewHelpfulIds: string[] = [];
      let notifications: AppNotification[] = [];
      let rewardTransactions: RewardTransaction[] = [];

      if (profile) {
        const [voteRes, savedRes, revHelpRes, notifRes, txRes] = await Promise.all([
          supabase.from('requirement_votes').select('requirement_id, vote_type').eq('user_id', profile.id),
          supabase.from('saved_requirements').select('requirement_id').eq('user_id', profile.id),
          supabase.from('review_helpful_votes').select('review_id').eq('user_id', profile.id),
          supabase.from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
          supabase.from('reward_transactions').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }),
        ]);

        (voteRes.data || []).forEach((v) => {
          userVotes[v.requirement_id] = v.vote_type as 1 | -1;
        });
        savedIds = (savedRes.data || []).map((s) => s.requirement_id);
        reviewHelpfulIds = (revHelpRes.data || []).map((h) => h.review_id);
        notifications = (notifRes.data as AppNotification[]) || [];
        rewardTransactions = ((txRes.data as RewardTransaction[]) || []).map((t) => ({
          ...t,
          is_demo_credit: true,
        }));
      }

      setState((prev) => ({
        ...prev,
        platforms: mappedPlatforms.length ? mappedPlatforms : prev.platforms,
        bugs: mappedBugs,
        reviews: mappedReviews,
        requirements: mappedReqs,
        comments: mappedComments,
        rewardOffers: mappedOffers,
        contributors: (contribRes.data as Profile[]) || prev.contributors,
        userVotes,
        savedIds,
        reviewHelpfulIds,
        notifications,
        rewardTransactions,
      }));
    } finally {
      setLoadingData(false);
    }
  }, [isLiveSupabase, profile]);

  useEffect(() => {
    if (isLiveSupabase) {
      loadSupabaseData();
    }
  }, [isLiveSupabase, loadSupabaseData]);

  // Compute live platform stats dynamically in preview mode
  const computedPlatforms = useMemo(() => {
    if (isLiveSupabase) return state.platforms;
    return state.platforms.map((p) => {
      const base = SEED_PLATFORMS.find((sp) => sp.id === p.id);
      const addedBugs = state.bugs.filter((b) => b.platform_id === p.id).length;
      const addedRevs = state.reviews.filter((r) => r.platform_id === p.id);
      const addedReqs = state.requirements.filter((q) => q.platform_id === p.id).length;
      const avg = addedRevs.length
        ? Number(
            (
              ((base?.average_rating ?? 4.2) * 4 + addedRevs.reduce((s, r) => s + r.rating, 0)) /
              (4 + addedRevs.length)
            ).toFixed(1),
          )
        : base?.average_rating ?? 4.2;

      return {
        ...p,
        bug_count: Math.max(base?.bug_count ?? 0, addedBugs),
        review_count: Math.max(base?.review_count ?? 0, addedRevs.length),
        requirement_count: Math.max(base?.requirement_count ?? 0, addedReqs),
        average_rating: avg,
      };
    });
  }, [isLiveSupabase, state.platforms, state.bugs, state.reviews, state.requirements]);

  const submitBugReport: DataContextValue['submitBugReport'] = async (input) => {
    if (!profile) return { error: 'Please sign in to submit a bug report.' };

    const plat = computedPlatforms.find((p) => p.id === input.platformId);
    let screenshotUrl: string | null = null;

    if (isLiveSupabase && supabase) {
      if (input.screenshotFile) {
        const ext = input.screenshotFile.name.split('.').pop() || 'png';
        const path = `${profile.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('bug-screenshots')
          .upload(path, input.screenshotFile, { upsert: false });

        if (!uploadErr) {
          const { data: pub } = supabase.storage.from('bug-screenshots').getPublicUrl(path);
          screenshotUrl = pub.publicUrl;
        }
      }

      const { data, error } = await supabase
        .from('bug_reports')
        .insert({
          platform_id: input.platformId,
          author_id: profile.id,
          title: input.title.trim(),
          description: input.description.trim(),
          steps_to_reproduce: input.stepsToReproduce.trim(),
          expected_behaviour: input.expectedBehaviour.trim(),
          actual_behaviour: input.actualBehaviour.trim(),
          severity: input.severity,
          screenshot_url: screenshotUrl,
        })
        .select('*')
        .single();

      if (error) return { error: error.message };
      await loadSupabaseData();
      return { data: data as BugReport };
    }

    if (input.screenshotFile) {
      screenshotUrl = URL.createObjectURL(input.screenshotFile);
    }

    const created: BugReport = {
      id: `bug-${Date.now()}`,
      platform_id: input.platformId,
      platform_slug: plat?.slug,
      platform_name: plat?.name,
      author_id: profile.id,
      author_name: profile.full_name,
      author_username: profile.username,
      title: input.title.trim(),
      description: input.description.trim(),
      steps_to_reproduce: input.stepsToReproduce.trim(),
      expected_behaviour: input.expectedBehaviour.trim(),
      actual_behaviour: input.actualBehaviour.trim(),
      severity: input.severity,
      screenshot_url: screenshotUrl,
      status: 'Submitted',
      helpful_count: 1,
      comments_count: 0,
      created_at: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      bugs: [created, ...prev.bugs],
    }));
    return { data: created };
  };

  const updateBugStatus: DataContextValue['updateBugStatus'] = async (bugId, status) => {
    if (!profile || !['developer', 'company', 'admin'].includes(profile.role)) {
      return { error: 'Only developer, company, or admin accounts can update bug status.' };
    }

    if (isLiveSupabase && supabase) {
      const { error } = await supabase.from('bug_reports').update({ status }).eq('id', bugId);
      if (error) return { error: error.message };
      await loadSupabaseData();
      return {};
    }

    setState((prev) => ({
      ...prev,
      bugs: prev.bugs.map((b) => (b.id === bugId ? { ...b, status, updated_at: new Date().toISOString() } : b)),
    }));
    return {};
  };

  const submitReview: DataContextValue['submitReview'] = async (input) => {
    if (!profile) return { error: 'Please sign in to write a review.' };

    const existing = state.reviews.find(
      (r) => r.platform_id === input.platformId && r.author_id === profile.id,
    );
    if (existing) {
      return { error: 'You have already submitted a review for this platform.' };
    }

    const plat = computedPlatforms.find((p) => p.id === input.platformId);

    if (isLiveSupabase && supabase) {
      const { data, error } = await supabase
        .from('reviews')
        .insert({
          platform_id: input.platformId,
          author_id: profile.id,
          rating: input.rating,
          title: input.title.trim(),
          description: input.description.trim(),
        })
        .select('*')
        .single();

      if (error) return { error: error.message };
      await loadSupabaseData();
      return { data: data as Review };
    }

    const created: Review = {
      id: `rev-${Date.now()}`,
      platform_id: input.platformId,
      platform_slug: plat?.slug,
      platform_name: plat?.name,
      author_id: profile.id,
      author_name: profile.full_name,
      author_username: profile.username,
      rating: input.rating,
      title: input.title.trim(),
      description: input.description.trim(),
      helpful_count: 0,
      created_at: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      reviews: [created, ...prev.reviews],
    }));
    return { data: created };
  };

  const toggleReviewHelpful: DataContextValue['toggleReviewHelpful'] = async (reviewId) => {
    if (!profile) return;
    const alreadyVoted = state.reviewHelpfulIds.includes(reviewId);

    if (isLiveSupabase && supabase) {
      if (alreadyVoted) {
        await supabase
          .from('review_helpful_votes')
          .delete()
          .eq('review_id', reviewId)
          .eq('user_id', profile.id);
      } else {
        await supabase
          .from('review_helpful_votes')
          .insert({ review_id: reviewId, user_id: profile.id });
      }
      await loadSupabaseData();
      return;
    }

    setState((prev) => ({
      ...prev,
      reviewHelpfulIds: alreadyVoted
        ? prev.reviewHelpfulIds.filter((id) => id !== reviewId)
        : [...prev.reviewHelpfulIds, reviewId],
      reviews: prev.reviews.map((r) =>
        r.id === reviewId
          ? { ...r, helpful_count: Math.max(0, r.helpful_count + (alreadyVoted ? -1 : 1)) }
          : r,
      ),
    }));
  };

  const submitRequirement: DataContextValue['submitRequirement'] = async (input) => {
    if (!profile) return { error: 'Please sign in to submit an improvement requirement.' };
    const plat = computedPlatforms.find((p) => p.id === input.platformId);

    if (isLiveSupabase && supabase) {
      const { data, error } = await supabase
        .from('requirements')
        .insert({
          platform_id: input.platformId,
          author_id: profile.id,
          title: input.title.trim(),
          detailed_explanation: input.detailedExplanation.trim(),
          problem_solved: input.problemSolved.trim(),
          proposed_solution: input.proposedSolution.trim(),
          expected_benefits: input.expectedBenefits.trim(),
          category: input.category,
        })
        .select('*')
        .single();

      if (error) return { error: error.message };
      await loadSupabaseData();
      return { data: data as Requirement };
    }

    const created: Requirement = {
      id: `req-${Date.now()}`,
      platform_id: input.platformId,
      platform_slug: plat?.slug,
      platform_name: plat?.name,
      author_id: profile.id,
      author_name: profile.full_name,
      author_username: profile.username,
      title: input.title.trim(),
      detailed_explanation: input.detailedExplanation.trim(),
      problem_solved: input.problemSolved.trim(),
      proposed_solution: input.proposedSolution.trim(),
      expected_benefits: input.expectedBenefits.trim(),
      category: input.category,
      status: 'New',
      upvotes_count: 1,
      downvotes_count: 0,
      score: 1,
      comments_count: 0,
      created_at: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      requirements: [created, ...prev.requirements],
      userVotes: { ...prev.userVotes, [created.id]: 1 },
    }));
    return { data: created };
  };

  const voteRequirement: DataContextValue['voteRequirement'] = async (requirementId, voteType) => {
    if (!profile) return;
    const currentVote = state.userVotes[requirementId] ?? 0;

    if (isLiveSupabase && supabase) {
      if (currentVote === voteType) {
        await supabase
          .from('requirement_votes')
          .delete()
          .eq('requirement_id', requirementId)
          .eq('user_id', profile.id);
      } else {
        await supabase.from('requirement_votes').upsert(
          {
            requirement_id: requirementId,
            user_id: profile.id,
            vote_type: voteType,
          },
          { onConflict: 'requirement_id,user_id' },
        );
      }
      await loadSupabaseData();
      return;
    }

    // Local preview: atomic toggle or switch
    setState((prev) => {
      const nextVotes = { ...prev.userVotes };
      let upDelta = 0;
      let downDelta = 0;

      if (currentVote === voteType) {
        delete nextVotes[requirementId];
        if (voteType === 1) upDelta = -1;
        else downDelta = -1;
      } else {
        nextVotes[requirementId] = voteType;
        if (currentVote === 1) upDelta -= 1;
        if (currentVote === -1) downDelta -= 1;
        if (voteType === 1) upDelta += 1;
        else downDelta += 1;
      }

      return {
        ...prev,
        userVotes: nextVotes,
        requirements: prev.requirements.map((r) => {
          if (r.id !== requirementId) return r;
          const upvotes_count = Math.max(0, r.upvotes_count + upDelta);
          const downvotes_count = Math.max(0, r.downvotes_count + downDelta);
          return {
            ...r,
            upvotes_count,
            downvotes_count,
            score: upvotes_count - downvotes_count,
          };
        }),
      };
    });
  };

  const toggleSaveRequirement: DataContextValue['toggleSaveRequirement'] = async (requirementId) => {
    if (!profile) return;
    const isSaved = state.savedIds.includes(requirementId);

    if (isLiveSupabase && supabase) {
      if (isSaved) {
        await supabase
          .from('saved_requirements')
          .delete()
          .eq('requirement_id', requirementId)
          .eq('user_id', profile.id);
      } else {
        await supabase
          .from('saved_requirements')
          .insert({ requirement_id: requirementId, user_id: profile.id });
      }
      await loadSupabaseData();
      return;
    }

    setState((prev) => ({
      ...prev,
      savedIds: isSaved
        ? prev.savedIds.filter((id) => id !== requirementId)
        : [...prev.savedIds, requirementId],
    }));
  };

  const updateRequirementStatus: DataContextValue['updateRequirementStatus'] = async (
    requirementId,
    status,
  ) => {
    if (!profile || !['developer', 'company', 'admin'].includes(profile.role)) {
      return { error: 'Only authorized developer or company accounts can update requirement status.' };
    }

    if (isLiveSupabase && supabase) {
      const { error } = await supabase
        .from('requirements')
        .update({ status })
        .eq('id', requirementId);
      if (error) return { error: error.message };
      await loadSupabaseData();
      return {};
    }

    setState((prev) => ({
      ...prev,
      requirements: prev.requirements.map((r) =>
        r.id === requirementId ? { ...r, status, updated_at: new Date().toISOString() } : r,
      ),
    }));
    return {};
  };

  const addComment: DataContextValue['addComment'] = async (input) => {
    if (!profile) return { error: 'Please sign in to post a comment.' };

    const isOfficialDev = profile.role === 'developer' || profile.role === 'company';

    if (isLiveSupabase && supabase) {
      const { error } = await supabase.from('comments').insert({
        target_type: input.targetType,
        target_id: input.targetId,
        author_id: profile.id,
        parent_id: input.parentId || null,
        body: input.body.trim(),
        is_official_dev_reply: isOfficialDev,
      });
      if (error) return { error: error.message };
      await loadSupabaseData();
      return {};
    }

    const created: CommentItem = {
      id: `cmt-${Date.now()}`,
      target_type: input.targetType,
      target_id: input.targetId,
      author_id: profile.id,
      author_name: profile.full_name,
      author_username: profile.username,
      author_role: profile.role,
      parent_id: input.parentId || null,
      body: input.body.trim(),
      helpful_count: 0,
      is_official_dev_reply: isOfficialDev,
      created_at: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      comments: [...prev.comments, created],
      requirements:
        input.targetType === 'requirement'
          ? prev.requirements.map((r) =>
              r.id === input.targetId ? { ...r, comments_count: r.comments_count + 1 } : r,
            )
          : prev.requirements,
      bugs:
        input.targetType === 'bug'
          ? prev.bugs.map((b) =>
              b.id === input.targetId ? { ...b, comments_count: b.comments_count + 1 } : b,
            )
          : prev.bugs,
    }));
    return {};
  };

  const createRewardOffer: DataContextValue['createRewardOffer'] = async (input) => {
    if (!profile || !['developer', 'company', 'admin'].includes(profile.role)) {
      return { error: 'Only developer or company accounts can create demo reward offers.' };
    }

    const req = state.requirements.find((r) => r.id === input.requirementId);
    const plat = computedPlatforms.find((p) => p.id === input.platformId);

    if (isLiveSupabase && supabase) {
      const { error } = await supabase.from('reward_offers').insert({
        developer_id: profile.id,
        requirement_id: input.requirementId,
        platform_id: input.platformId,
        title: input.title.trim(),
        description: input.description.trim(),
        amount_usd: input.amountUsd,
        is_demo_credit: true,
      });
      if (error) return { error: error.message };
      await loadSupabaseData();
      return {};
    }

    const offer: RewardOffer = {
      id: `offer-${Date.now()}`,
      developer_id: profile.id,
      developer_name: profile.full_name,
      company_name: profile.company_name || 'Independent Dev Studio',
      requirement_id: input.requirementId,
      requirement_title: req?.title,
      platform_id: input.platformId,
      platform_name: plat?.name,
      title: input.title.trim(),
      description: input.description.trim(),
      amount_usd: input.amountUsd,
      status: 'Open',
      is_demo_credit: true,
      created_at: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      rewardOffers: [offer, ...prev.rewardOffers],
      requirements: prev.requirements.map((r) =>
        r.id === input.requirementId ? { ...r, reward_offer_usd: input.amountUsd } : r,
      ),
    }));
    return {};
  };

  const awardDemoCredit: DataContextValue['awardDemoCredit'] = async (input) => {
    if (!profile || !['developer', 'company', 'admin'].includes(profile.role)) {
      return { error: 'Only authorized developer or company accounts can award demo credits.' };
    }

    if (isLiveSupabase && supabase) {
      const { error: txErr } = await supabase.from('reward_transactions').insert({
        user_id: input.recipientUserId,
        offer_id: input.offerId,
        requirement_id: input.requirementId,
        amount_usd: input.amountUsd,
        status: 'Approved',
        description: `Demo Credit Awarded for "${input.requirementTitle}"`,
        is_demo_credit: true,
      });
      if (txErr) return { error: txErr.message };

      await supabase.from('reward_offers').update({ status: 'Awarded' }).eq('id', input.offerId);
      await loadSupabaseData();
      return {};
    }

    const tx: RewardTransaction = {
      id: `tx-${Date.now()}`,
      user_id: input.recipientUserId,
      offer_id: input.offerId,
      requirement_id: input.requirementId,
      requirement_title: input.requirementTitle,
      platform_name: input.platformName,
      amount_usd: input.amountUsd,
      status: 'Approved',
      description: `Demo Credit Awarded by ${profile.company_name || profile.full_name} (Non-cash)`,
      is_demo_credit: true,
      created_at: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      rewardTransactions: [tx, ...prev.rewardTransactions],
      rewardOffers: prev.rewardOffers.map((o) =>
        o.id === input.offerId ? { ...o, status: 'Awarded' } : o,
      ),
    }));
    return {};
  };

  const markNotificationRead: DataContextValue['markNotificationRead'] = async (notificationId) => {
    if (isLiveSupabase && supabase && profile) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId)
        .eq('user_id', profile.id);
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, is_read: true } : n,
      ),
    }));
  };

  const markAllNotificationsRead: DataContextValue['markAllNotificationsRead'] = async () => {
    if (isLiveSupabase && supabase && profile) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', profile.id);
    }
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, is_read: true })),
    }));
  };

  const flagContent: DataContextValue['flagContent'] = async (input) => {
    if (!profile) return { error: 'Please sign in to flag content.' };

    if (isLiveSupabase && supabase) {
      const { error } = await supabase.from('moderation_reports').insert({
        target_type: input.targetType,
        target_id: input.targetId,
        target_title: input.targetTitle,
        reason: input.reason,
        reporter_id: profile.id,
      });
      if (error) return { error: error.message };
      return {};
    }

    const report: ModerationReport = {
      id: `mod-${Date.now()}`,
      target_type: input.targetType,
      target_id: input.targetId,
      target_title: input.targetTitle,
      reason: input.reason,
      reporter_username: profile.username,
      status: 'Open',
      created_at: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      moderationReports: [report, ...prev.moderationReports],
    }));
    return {};
  };

  const resolveModerationReport: DataContextValue['resolveModerationReport'] = async (
    reportId,
    status,
  ) => {
    if (!profile || profile.role !== 'admin') return;
    if (isLiveSupabase && supabase) {
      await supabase.from('moderation_reports').update({ status }).eq('id', reportId);
    }
    setState((prev) => ({
      ...prev,
      moderationReports: prev.moderationReports.map((m) =>
        m.id === reportId ? { ...m, status } : m,
      ),
    }));
  };

  const resetPreviewData = () => {
    localStorage.removeItem(LOCAL_STATE_KEY);
    setState(buildInitialState());
  };

  return (
    <DataContext.Provider
      value={{
        ...state,
        platforms: computedPlatforms,
        isLiveSupabase,
        loadingData,
        submitBugReport,
        updateBugStatus,
        submitReview,
        toggleReviewHelpful,
        submitRequirement,
        voteRequirement,
        toggleSaveRequirement,
        updateRequirementStatus,
        addComment,
        createRewardOffer,
        awardDemoCredit,
        markNotificationRead,
        markAllNotificationsRead,
        flagContent,
        resolveModerationReport,
        resetPreviewData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
