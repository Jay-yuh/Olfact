import React from 'react';
import { Bookmark, Trash2, X } from 'lucide-react';

interface CancelSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveDraft: () => void;
  onDiscard: () => void;
}

export const CancelSheet: React.FC<CancelSheetProps> = ({
  isOpen,
  onClose,
  onSaveDraft,
  onDiscard,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-md bg-bg-surface border-t border-border-subtle rounded-t-3xl p-6 shadow-elevated space-y-5 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="w-10 h-1 bg-border-subtle rounded-full mx-auto" />
          <button
            onClick={onClose}
            className="absolute right-5 top-5 p-1 text-text-secondary hover:text-text-primary"
            aria-label="Close sheet"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1 text-left pt-1">
          <h3 className="font-serif text-xl font-medium text-text-primary">
            Exit Evaluation?
          </h3>
          <p className="text-[13px] text-text-secondary">
            You can keep your test as a resumable draft or discard your unsaved changes.
          </p>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            onClick={onSaveDraft}
            className="w-full h-12 rounded-xl bg-bg-elevated hover:bg-[#2c2226] text-text-primary font-medium text-sm flex items-center justify-center gap-2 border border-border-subtle transition-colors"
          >
            <Bookmark className="w-4 h-4 text-accent-soft" />
            <span>Save as Draft</span>
          </button>

          <button
            type="button"
            onClick={onDiscard}
            className="w-full h-12 rounded-xl bg-[#2A1215] hover:bg-[#38161B] text-state-danger font-medium text-sm flex items-center justify-center gap-2 border border-state-danger/40 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Discard Test</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full h-11 text-text-secondary hover:text-text-primary text-[13px] font-medium transition-colors"
          >
            Continue Editing
          </button>
        </div>
      </div>
    </div>
  );
};
