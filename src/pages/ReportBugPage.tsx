import React, { useState } from 'react';
import { AlertTriangle, Bug, ImagePlus, ShieldAlert } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useData } from '../context/DataContext';
import type { BugReport } from '../types';
import { containsSensitiveSecurityTerms } from '../utils/formatters';

export const ReportBugPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { platforms, submitBugReport } = useData();
  const navigate = useNavigate();

  const initialPlatform = platforms.find((p) => p.slug === slug) ?? platforms[0];
  const [platformId, setPlatformId] = useState(initialPlatform?.id ?? '');
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<BugReport['severity']>('Medium');
  const [description, setDescription] = useState('');
  const [stepsToReproduce, setStepsToReproduce] = useState('');
  const [expectedBehaviour, setExpectedBehaviour] = useState('');
  const [actualBehaviour, setActualBehaviour] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [ackNotSecurity, setAckNotSecurity] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPlatform = platforms.find((p) => p.id === platformId);
  const securityKeywordDetected = containsSensitiveSecurityTerms(
    `${title} ${description} ${stepsToReproduce} ${actualBehaviour}`,
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setScreenshotFile(null);
      return;
    }
    if (!file.type.startsWith('image/')) {
      setError('Screenshot attachment must be an image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Screenshot file size must be under 5 MB.');
      return;
    }
    setError(null);
    setScreenshotFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 5) {
      setError('Bug title must be at least 5 characters.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please provide at least 15 characters describing the bug.');
      return;
    }
    if (securityKeywordDetected) {
      setError(
        'Potential security vulnerability detected. Sensitive security issues must NOT be posted publicly — please use the vendor’s official private responsible disclosure / security channel.',
      );
      return;
    }
    if (!ackNotSecurity) {
      setError('Please confirm that this report is a functional/UI bug and not an undisclosed security exploit.');
      return;
    }

    setSubmitting(true);
    const res = await submitBugReport({
      platformId,
      title,
      description,
      stepsToReproduce,
      expectedBehaviour,
      actualBehaviour,
      severity,
      screenshotFile,
    });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
    } else if (res.data) {
      navigate(`/bugs/${res.data.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-4 text-xs text-slate-400">
        <Link to={selectedPlatform ? `/platforms/${selectedPlatform.slug}` : '/explore'} className="text-cyan-300 hover:underline">
          ← Back to {selectedPlatform?.name || 'Explorer'}
        </Link>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pink-500/20 text-pink-400">
            <Bug className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white">Report a Bug</h1>
            <p className="text-xs text-slate-400">
              Help product teams reproduce and fix functional, layout, or performance glitches.
            </p>
          </div>
        </div>

        {/* Responsible Security Disclosure Guardrail */}
        <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
          <div className="flex items-center gap-2 font-bold text-amber-300">
            <ShieldAlert className="h-4 w-4" />
            Responsible Disclosure Notice
          </div>
          <p className="mt-1">
            Do not perform unauthorized security testing or publish sensitive vulnerabilities (such as
            auth bypasses, exposed tokens, SQLi, or XSS exploits) on public ImproveX boards. Always
            report security issues directly through the platform’s official private security channel.
          </p>
        </div>

        {securityKeywordDetected && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/15 p-4 text-xs text-rose-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>
              Your text contains security-related terms. Public bug posts cannot include security
              vulnerabilities or exploits. Please submit security findings privately to the vendor.
            </span>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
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
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as BugReport['severity'])}
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              >
                <option value="Low">Low — Minor visual or copy issue</option>
                <option value="Medium">Medium — Feature glitch with workaround</option>
                <option value="High">High — Core workflow broken</option>
                <option value="Critical">Critical — App crash or data loss</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Bug Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dark mode toggle resets after page reload on mobile Safari"
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Bug Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize the issue, device/browser environment, and frequency..."
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Steps to Reproduce
            </label>
            <textarea
              rows={3}
              value={stepsToReproduce}
              onChange={(e) => setStepsToReproduce(e.target.value)}
              placeholder={'1. Open settings...\n2. Switch theme...\n3. Refresh page...'}
              required
              className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Expected Behaviour
              </label>
              <textarea
                rows={2}
                value={expectedBehaviour}
                onChange={(e) => setExpectedBehaviour(e.target.value)}
                placeholder="What should happen?"
                required
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Actual Behaviour
              </label>
              <textarea
                rows={2}
                value={actualBehaviour}
                onChange={(e) => setActualBehaviour(e.target.value)}
                placeholder="What happened instead?"
                required
                className="w-full rounded-xl border border-white/10 bg-[#070817] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Screenshot Attachment (Optional, max 5 MB)
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#070817] px-4 py-3 text-xs text-slate-300 hover:border-violet-400">
              <ImagePlus className="h-5 w-5 text-violet-400" />
              <span>{screenshotFile ? screenshotFile.name : 'Choose a PNG, JPG, or WebP screenshot'}</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={ackNotSecurity}
              onChange={(e) => setAckNotSecurity(e.target.checked)}
              className="mt-0.5 rounded border-white/20 bg-[#070817]"
            />
            <span>
              I confirm this is a non-security functional/UX bug report and contains no private user
              data or security exploit details.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || securityKeywordDetected}
            className="w-full rounded-xl bg-gradient-to-r from-pink-600 to-violet-600 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-50"
          >
            {submitting ? 'Submitting Bug Report...' : 'Submit Bug Report'}
          </button>
        </form>
      </div>
    </div>
  );
};
