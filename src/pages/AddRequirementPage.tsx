import React, { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import type { RequirementCategory } from '../types';

const CATEGORIES: RequirementCategory[] = [
  'UX / UI',
  'New Feature',
  'Performance',
  'Accessibility',
  'Integration',
  'Mobile Experience',
  'Privacy & Control',
];

export const AddRequirementPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { platforms, submitRequirement } = useData();
  const navigate = useNavigate();

  const initialPlatform = platforms.find((p) => p.slug === slug) ?? platforms[0];
  const [platformId, setPlatformId] = useState(initialPlatform?.id ?? '');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RequirementCategory>('New Feature');
  const [detailedExplanation, setDetailedExplanation] = useState('');
  const [problemSolved, setProblemSolved] = useState('');
  const [proposedSolution, setProposedSolution] = useState('');
  const [expectedBenefits, setExpectedBenefits] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPlatform = platforms.find((p) => p.id === platformId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 5) {
      setError('Requirement title must be at least 5 characters.');
      return;
    }
    if (detailedExplanation.trim().length < 20) {
      setError('Detailed explanation must be at least 20 characters.');
      return;
    }

    setSubmitting(true);
    const res = await submitRequirement({
      platformId,
      title,
      detailedExplanation,
      problemSolved,
      proposedSolution,
      expectedBenefits,
      category,
    });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else if (res.data) {
      navigate(`/requirements/${res.data.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-4 text-xs text-slate-400">
        <Link
          to={selectedPlatform ? `/platforms/${selectedPlatform.slug}` : '/requirements'}
          className="text-cyan-300 hover:underline"
        >
          ← Back to {selectedPlatform?.name || 'Marketplace'}
        </Link>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-300">
            <Lightbulb className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white">
              Add Improvement Requirement
            </h1>
            <p className="text-xs text-slate-400">
              Propose a structured feature or product enhancement for the community to vote on.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Platform</label>
              <select
                value={platformId}
                onChange={(e) => setPlatformId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {platforms.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RequirementCategory)}
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Requirement Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Keyboard-first Command Palette for Workspace Switching"
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Detailed Explanation
            </label>
            <textarea
              rows={3}
              value={detailedExplanation}
              onChange={(e) => setDetailedExplanation(e.target.value)}
              placeholder="Provide full context on how users currently experience this gap..."
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Problem Being Solved
            </label>
            <textarea
              rows={2}
              value={problemSolved}
              onChange={(e) => setProblemSolved(e.target.value)}
              placeholder="What specific friction or pain point does this eliminate?"
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Proposed Solution
            </label>
            <textarea
              rows={3}
              value={proposedSolution}
              onChange={(e) => setProposedSolution(e.target.value)}
              placeholder="Describe the ideal UX flow, UI controls, or technical behavior..."
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Expected Benefits
            </label>
            <textarea
              rows={2}
              value={expectedBenefits}
              onChange={(e) => setExpectedBenefits(e.target.value)}
              placeholder="Quantify impact: faster workflows, fewer errors, better retention..."
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/25 transition hover:brightness-110 disabled:opacity-50"
          >
            {submitting ? 'Publishing Idea...' : 'Publish Requirement'}
          </button>
        </form>
      </div>
    </div>
  );
};
