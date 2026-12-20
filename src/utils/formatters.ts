import type { BugStatus, RequirementStatus } from '../types';

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDemoUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(amount);
}

export const BUG_STATUS_COLORS: Record<BugStatus, string> = {
  Submitted: 'bg-slate-500/15 text-slate-300 border-slate-400/25',
  'Under Review': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Confirmed: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30',
  'In Progress': 'bg-violet-500/15 text-violet-300 border-violet-400/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Closed: 'bg-zinc-600/20 text-zinc-400 border-zinc-500/25',
};

export const REQUIREMENT_STATUS_COLORS: Record<RequirementStatus, string> = {
  New: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
  'Under Review': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Accepted: 'bg-violet-500/15 text-violet-300 border-violet-400/35',
  'In Development': 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/35',
  Implemented: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  Declined: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
};

const SENSITIVE_SECURITY_PATTERNS = [
  /\b(xss|sql\s*injection|sqli|rce|remote\s*code\s*execution|csrf|ssrf|privilege\s*escalation|auth\s*bypass|token\s*leak|api\s*key|zero[- ]day|exploit|vulnerability|cve-\d+)\b/i,
];

export function containsSensitiveSecurityTerms(text: string): boolean {
  return SENSITIVE_SECURITY_PATTERNS.some((regex) => regex.test(text));
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
