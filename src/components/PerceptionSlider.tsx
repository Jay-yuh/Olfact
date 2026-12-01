import React from 'react';
import { RotateCcw } from 'lucide-react';

interface PerceptionSliderProps {
  label: string;
  value?: number; // undefined means "Unrated"
  onChange: (val?: number) => void;
  metricType?: 'default' | 'intensity';
}

export const PerceptionSlider: React.FC<PerceptionSliderProps> = ({
  label,
  value,
  onChange,
  metricType = 'default'
}) => {
  const isUnrated = value === undefined;

  const getQualitativeDescription = (val: number) => {
    if (metricType === 'intensity') {
      if (val < 25) return 'Intimate (skin scent)';
      if (val < 50) return 'Moderate (arm’s length)';
      if (val < 75) return 'Pronounced (2-3 ft)';
      return 'Strong (6+ ft projection)';
    }

    if (val < 20) return `Subtle (${val}%)`;
    if (val < 45) return `Low (${val}%)`;
    if (val < 70) return `Moderate (${val}%)`;
    if (val < 85) return `High (${val}%)`;
    return `Very High (${val}%)`;
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(undefined);
  };

  return (
    <div className="space-y-2 py-1">
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-medium text-text-primary tracking-tight">
          {label}
        </span>
        <div className="flex items-center gap-2">
          {isUnrated ? (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-state-unrated text-state-unratedText border border-border-subtle/60">
              Unrated
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-medium text-accent-soft">
                {getQualitativeDescription(value)}
              </span>
              <button
                type="button"
                onClick={handleReset}
                title="Reset to Unrated"
                className="p-1 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
                aria-label={`Reset ${label} to Unrated`}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="relative flex items-center h-8">
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={isUnrated ? 50 : value}
          onChange={handleSliderChange}
          className={`w-full cursor-pointer ${isUnrated ? 'opacity-40 grayscale' : 'opacity-100'}`}
          aria-label={label}
        />
      </div>
    </div>
  );
};
