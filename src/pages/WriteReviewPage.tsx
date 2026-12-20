import React, { useState } from 'react';
import { PenLine } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { StarRating } from '../components/StarRating';
import { useData } from '../context/DataContext';

export const WriteReviewPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { platforms, submitReview } = useData();
  const navigate = useNavigate();

  const initialPlatform = platforms.find((p) => p.slug === slug) ?? platforms[0];
  const [platformId, setPlatformId] = useState(initialPlatform?.id ?? '');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPlatform = platforms.find((p) => p.id === platformId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (title.trim().length < 3) {
      setError('Review title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please write at least 15 characters explaining your rating.');
      return;
    }

    setSubmitting(true);
    const res = await submitReview({ platformId, rating, title, description });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else if (selectedPlatform) {
      navigate(`/platforms/${selectedPlatform.slug}`);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-4 text-xs text-slate-400">
        <Link
          to={selectedPlatform ? `/platforms/${selectedPlatform.slug}` : '/explore'}
          className="text-cyan-300 hover:underline"
        >
          ← Back to {selectedPlatform?.name || 'Explorer'}
        </Link>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
            <PenLine className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white">Write a Review</h1>
            <p className="text-xs text-slate-400">
              One verified review per user per platform keeps ratings fair and trustworthy.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
            <label className="mb-2 block text-xs font-semibold text-slate-300">
              Overall Star Rating ({rating}/5)
            </label>
            <StarRating rating={rating} interactive onChange={setRating} size="lg" />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Review Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your experience in one sentence"
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Detailed Review
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What works brilliantly? What slows you down or needs polish?"
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
          >
            {submitting ? 'Publishing Review...' : 'Publish Review'}
          </button>
        </form>
      </div>
    </div>
  );
};
