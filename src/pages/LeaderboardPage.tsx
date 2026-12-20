import React from 'react';
import { Award, Medal, Trophy } from 'lucide-react';
import { useData } from '../context/DataContext';

export const LeaderboardPage: React.FC = () => {
  const { contributors, requirements, bugs } = useData();
  const ranked = [...contributors].sort((a, b) => b.reputation_points - a.reputation_points);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
          Community Recognition
        </span>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
          Contributor Leaderboard
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
          Top product thinkers, QA testers, and developers ranked by verified community impact and
          reputation points.
        </p>
      </div>

      <div className="glass-panel mt-10 divide-y divide-white/10 rounded-3xl p-4 sm:p-6">
        {ranked.map((person, index) => {
          const reqCount = requirements.filter((r) => r.author_id === person.id).length;
          const bugCount = bugs.filter((b) => b.author_id === person.id).length;
          return (
            <div
              key={person.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-2 last:pb-2"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 font-mono text-sm font-bold text-cyan-300">
                  {index === 0 ? (
                    <Trophy className="h-5 w-5 text-amber-400" />
                  ) : index === 1 ? (
                    <Medal className="h-5 w-5 text-slate-300" />
                  ) : (
                    `#${index + 1}`
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-bold text-white">
                      {person.full_name}
                    </h2>
                    <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-300">
                      {person.role}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    @{person.username} • {reqCount} ideas • {bugCount} bugs
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 py-2">
                <Award className="h-4 w-4 text-fuchsia-300" />
                <span className="font-mono text-sm font-extrabold text-white">
                  {person.reputation_points.toLocaleString()} REP
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
