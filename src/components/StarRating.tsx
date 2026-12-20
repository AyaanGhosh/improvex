import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '../utils/formatters';

interface StarRatingProps {
  rating: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  interactive = false,
  onChange,
  size = 'sm',
}) => {
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(star)}
            className={cn(
              'transition-transform',
              interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default',
            )}
            aria-label={`Rate ${star} stars`}
          >
            <Star
              className={cn(
                iconSize,
                filled ? 'fill-amber-400 text-amber-400' : 'text-slate-600',
              )}
            />
          </button>
        );
      })}
    </div>
  );
};
