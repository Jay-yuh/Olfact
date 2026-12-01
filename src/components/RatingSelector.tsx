import React from 'react';
import { Star, RotateCcw } from 'lucide-react';

interface RatingSelectorProps {
  value?: number; // 1-5 or undefined
  onChange: (val?: number) => void;
}

export const RatingSelector: React.FC<RatingSelectorProps> = ({ value, onChange }) => {
  const isUnrated = value === undefined;

  return (
    <div className="space-y-2.5 py-1">
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-medium text-text-primary">
          Personal Rating
        </span>
        <div className="flex items-center gap-2">
          {isUnrated ? (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-state-unrated text-state-unratedText border border-border-subtle/60">
              Unrated
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-accent-soft flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-accent-soft text-accent-soft" />
                {value.toFixed(1)} / 5.0
              </span>
              <button
                type="button"
                onClick={() => onChange(undefined)}
                title="Reset to Unrated"
                className="p-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
                aria-label="Reset rating to Unrated"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((starVal) => {
          const isSelected = value !== undefined && value >= starVal;

          return (
            <button
              key={starVal}
              type="button"
              onClick={() => {
                if (value === starVal) {
                  // toggling off
                  onChange(undefined);
                } else {
                  onChange(starVal);
                }
              }}
              className={`h-11 rounded-xl flex items-center justify-center font-medium text-sm transition-all border ${
                isSelected
                  ? 'bg-accent-primary text-text-primary border-accent-primary shadow-[0_0_12px_rgba(112,2,15,0.4)]'
                  : 'bg-bg-elevated text-text-secondary border-border-subtle hover:border-text-secondary/40'
              }`}
            >
              <div className="flex items-center gap-1">
                <span>{starVal}</span>
                <Star
                  className={`w-3.5 h-3.5 ${
                    isSelected ? 'fill-accent-soft text-accent-soft' : 'text-text-muted'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
