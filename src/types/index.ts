export type UserRole = 'user' | 'developer' | 'company' | 'admin';

export type BugStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Confirmed'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export type RequirementStatus =
  | 'New'
  | 'Under Review'
  | 'Accepted'
  | 'In Development'
  | 'Implemented'
  | 'Declined';

export type PlatformCategory =
  | 'Social'
  | 'Developer Tools'
  | 'AI & Productivity'
  | 'Entertainment'
  | 'E-Commerce'
  | 'Communication'
  | 'Search & Cloud';

export interface Profile {
  id: string;
  username: string;
  full_name: string;
  avatar_url?: string | null;
  bio?: string | null;
  role: UserRole;
  reputation_points: number;
  company_name?: string | null;
  website?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Platform {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: PlatformCategory;
  website_url: string;
  logo_url: string;
  brand_color: string;
  is_trending: boolean;
  activity_score: number;
  bug_count: number;
  review_count: number;
  requirement_count: number;
  average_rating: number;
  created_at: string;
}

export interface BugReport {
  id: string;
  platform_id: string;
  platform_slug?: string;
  platform_name?: string;
  author_id: string;
  author_name?: string;
  author_username?: string;
  author_avatar?: string | null;
  title: string;
  description: string;
  steps_to_reproduce: string;
  expected_behaviour: string;
  actual_behaviour: string;
  screenshot_url?: string | null;
  status: BugStatus;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  helpful_count: number;
  comments_count: number;
  created_at: string;
  updated_at?: string;
}

export interface Review {
  id: string;
  platform_id: string;
  platform_slug?: string;
  platform_name?: string;
  author_id: string;
  author_name?: string;
  author_username?: string;
  author_avatar?: string | null;
  rating: number;
  title: string;
  description: string;
  helpful_count: number;
  user_has_voted?: boolean;
  created_at: string;
  updated_at?: string;
}

export type RequirementCategory =
  | 'UX / UI'
  | 'Performance'
  | 'New Feature'
  | 'Accessibility'
  | 'Integration'
  | 'Mobile Experience'
  | 'Privacy & Control';

export interface Requirement {
  id: string;
  platform_id: string;
  platform_slug?: string;
  platform_name?: string;
  author_id: string;
  author_name?: string;
  author_username?: string;
  author_avatar?: string | null;
  title: string;
  detailed_explanation: string;
  problem_solved: string;
  proposed_solution: string;
  expected_benefits: string;
  category: RequirementCategory;
  status: RequirementStatus;
  upvotes_count: number;
  downvotes_count: number;
  score: number;
  comments_count: number;
  user_vote?: 1 | -1 | 0;
  is_saved?: boolean;
  is_trending?: boolean;
  reward_offer_usd?: number | null;
  created_at: string;
  updated_at?: string;
}

export interface CommentItem {
  id: string;
  target_type: 'bug' | 'requirement' | 'review';
  target_id: string;
  author_id: string;
  author_name: string;
  author_username: string;
  author_role?: UserRole;
  parent_id?: string | null;
  body: string;
  helpful_count: number;
  is_official_dev_reply: boolean;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  link?: string;
  type: 'vote' | 'comment' | 'status' | 'reward' | 'system';
  is_read: boolean;
  created_at: string;
}

export interface DeveloperProfile {
  id: string;
  user_id: string;
  company_name: string;
  official_website: string;
  verified_domain: string;
  role_title: string;
  bio: string;
  verified_status: 'Pending' | 'Verified';
  created_at: string;
}

export interface RewardOffer {
  id: string;
  developer_id: string;
  developer_name: string;
  company_name: string;
  requirement_id: string;
  requirement_title?: string;
  platform_id: string;
  platform_name?: string;
  title: string;
  description: string;
  amount_usd: number;
  status: 'Open' | 'Awarded' | 'Cancelled';
  is_demo_credit: true;
  created_at: string;
}

export interface RewardTransaction {
  id: string;
  user_id: string;
  offer_id?: string | null;
  requirement_id?: string | null;
  requirement_title?: string;
  platform_name?: string;
  amount_usd: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  description: string;
  is_demo_credit: true;
  created_at: string;
}

export interface ModerationReport {
  id: string;
  target_type: 'bug' | 'requirement' | 'review' | 'comment';
  target_id: string;
  target_title: string;
  reason: string;
  reporter_username: string;
  status: 'Open' | 'Resolved' | 'Dismissed';
  created_at: string;
}
