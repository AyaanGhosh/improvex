import React from 'react';
import { Sparkles } from 'lucide-react';

const TICKER_MESSAGES = [
  'Report Bugs. Make Products Better.',
  'Share Ideas. Get Recognised.',
  'Your Feedback Can Shape The Future.',
  'Discover. Improve. Earn Recognition.',
  'Connect Users With Product Builders Worldwide.',
];

export const AnnouncementTicker: React.FC = () => {
  const repeated = [...TICKER_MESSAGES, ...TICKER_MESSAGES];

  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-[#090a1d]/90 py-3">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[#050511] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[#050511] to-transparent" />
      <div className="flex w-max animate-[ticker_36s_linear_infinite] items-center gap-10 hover:[animation-play-state:paused]">
        {repeated.map((msg, idx) => (
          <div key={idx} className="flex items-center gap-3 whitespace-nowrap text-sm font-medium text-slate-200">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/30 to-pink-500/30 text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="tracking-wide">{msg}</span>
            <span className="ml-6 h-1.5 w-1.5 rounded-full bg-fuchsia-400/70" />
          </div>
        ))}
      </div>
    </div>
  );
};
