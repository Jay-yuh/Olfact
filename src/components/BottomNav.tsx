import React from 'react';
import { BookOpen, PlusCircle, Layers, SlidersHorizontal } from 'lucide-react';
import type { ScreenTab } from '../types';

interface BottomNavProps {
  currentTab: ScreenTab;
  onSelectTab: (tab: ScreenTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onSelectTab }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-bg-secondary/95 backdrop-blur-md border-t border-border-subtle safe-bottom">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-around">
        {/* Tab 1: Journal / Home */}
        <button
          type="button"
          onClick={() => onSelectTab('journal')}
          className={`flex flex-col items-center justify-center gap-1 transition-all flex-1 py-1 ${
            currentTab === 'journal' ? 'text-accent-soft font-medium' : 'text-text-secondary hover:text-text-primary'
          }`}
          aria-label="Journal"
        >
          <BookOpen className={`w-5 h-5 ${currentTab === 'journal' ? 'text-accent-soft' : 'text-text-muted'}`} />
          <span className="text-[11px] tracking-tight">Journal</span>
        </button>

        {/* Tab 2: Evaluate */}
        <button
          type="button"
          onClick={() => onSelectTab('evaluate')}
          className={`flex flex-col items-center justify-center gap-1 transition-all flex-1 py-1 ${
            currentTab === 'evaluate' ? 'text-accent-soft font-medium' : 'text-text-secondary hover:text-text-primary'
          }`}
          aria-label="Evaluate"
        >
          <div className="relative">
            <PlusCircle className={`w-6 h-6 ${currentTab === 'evaluate' ? 'text-accent-primary fill-accent-soft/20' : 'text-text-muted'}`} />
          </div>
          <span className="text-[11px] tracking-tight">Evaluate</span>
        </button>

        {/* Tab 3: Fragrances & Categories */}
        <button
          type="button"
          onClick={() => onSelectTab('fragrances')}
          className={`flex flex-col items-center justify-center gap-1 transition-all flex-1 py-1 ${
            currentTab === 'fragrances' ? 'text-accent-soft font-medium' : 'text-text-secondary hover:text-text-primary'
          }`}
          aria-label="Fragrances & Categories"
        >
          <Layers className={`w-5 h-5 ${currentTab === 'fragrances' ? 'text-accent-soft' : 'text-text-muted'}`} />
          <span className="text-[11px] tracking-tight">Fragrances</span>
        </button>

        {/* Tab 4: Compare & Data */}
        <button
          type="button"
          onClick={() => onSelectTab('compare_data')}
          className={`flex flex-col items-center justify-center gap-1 transition-all flex-1 py-1 ${
            currentTab === 'compare_data' ? 'text-accent-soft font-medium' : 'text-text-secondary hover:text-text-primary'
          }`}
          aria-label="Compare & Data"
        >
          <SlidersHorizontal className={`w-5 h-5 ${currentTab === 'compare_data' ? 'text-accent-soft' : 'text-text-muted'}`} />
          <span className="text-[11px] tracking-tight">Compare</span>
        </button>
      </div>
    </nav>
  );
};
