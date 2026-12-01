import React, { useState } from 'react';
import { Plus, Check } from 'lucide-react';
import { DEFAULT_SUGGESTIONS } from '../constants/tags';

interface TagSelectorProps {
  selectedTags: string[];
  onChange: (tags: string[]) => void;
  availableSuggestions?: string[];
  onAddCustomTag?: (tag: string) => void;
}

export const TagSelector: React.FC<TagSelectorProps> = ({
  selectedTags,
  onChange,
  availableSuggestions = DEFAULT_SUGGESTIONS,
  onAddCustomTag,
}) => {
  const [isAddingCustom, setIsAddingCustom] = useState(false);
  const [customInput, setCustomInput] = useState('');

  // Combine suggestions with any already-selected tags
  const allTags = Array.from(new Set([...availableSuggestions, ...selectedTags]));

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onChange(selectedTags.filter((t) => t !== tag));
    } else {
      onChange([...selectedTags, tag]);
    }
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (trimmed) {
      if (!selectedTags.includes(trimmed)) {
        onChange([...selectedTags, trimmed]);
      }
      onAddCustomTag?.(trimmed);
    }
    setCustomInput('');
    setIsAddingCustom(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {allTags.map((tag) => {
          const isSelected = selectedTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all min-h-[36px] flex items-center gap-1.5 border ${
                isSelected
                  ? 'bg-accent-soft text-accent-softText border-accent-primary font-semibold shadow-sm'
                  : 'bg-bg-elevated text-text-primary border-border-subtle hover:border-text-secondary/40'
              }`}
            >
              {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
              {tag}
            </button>
          );
        })}

        {isAddingCustom ? (
          <form onSubmit={handleAddCustom} className="inline-flex items-center">
            <input
              type="text"
              autoFocus
              placeholder="Tag name..."
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onBlur={() => {
                if (!customInput.trim()) setIsAddingCustom(false);
              }}
              className="px-3 py-1.5 rounded-full text-[13px] bg-bg-elevated border border-accent-primary text-text-primary placeholder:text-text-muted focus:outline-none w-28"
            />
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingCustom(true)}
            className="px-3 py-1.5 rounded-full text-[13px] font-medium text-text-secondary border border-dashed border-border-subtle hover:border-accent-soft hover:text-text-primary transition-colors flex items-center gap-1 min-h-[36px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Custom tag</span>
          </button>
        )}
      </div>
    </div>
  );
};
