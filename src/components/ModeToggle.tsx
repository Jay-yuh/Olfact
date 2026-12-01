import React from 'react';
import { Store, Home } from 'lucide-react';
import type { EvaluationMode } from '../types';

interface ModeToggleProps {
  mode: EvaluationMode;
  onChange: (mode: EvaluationMode) => void;
}

export const ModeToggle: React.FC<ModeToggleProps> = ({ mode, onChange }) => {
  return (
    <div className="bg-bg-surface p-1 rounded-2xl border border-border-subtle flex gap-1 shadow-card">
      <button
        type="button"
        onClick={() => onChange('shop')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[14px] font-medium transition-all ${
          mode === 'shop'
            ? 'bg-bg-elevated text-accent-soft border border-accent-primary/60 shadow-[0_0_12px_rgba(112,2,15,0.25)]'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        <Store className={`w-4 h-4 ${mode === 'shop' ? 'text-accent-soft' : 'text-text-muted'}`} />
        <span>Shop Testing</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('home')}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[14px] font-medium transition-all ${
          mode === 'home'
            ? 'bg-bg-elevated text-accent-soft border border-accent-primary/60 shadow-[0_0_12px_rgba(112,2,15,0.25)]'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        <Home className={`w-4 h-4 ${mode === 'home' ? 'text-accent-soft' : 'text-text-muted'}`} />
        <span>Home Testing</span>
      </button>
    </div>
  );
};
