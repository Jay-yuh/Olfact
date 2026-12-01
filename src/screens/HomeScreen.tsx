import React from 'react';
import { Beaker, BookOpen, Layers, ArrowUpRight, Star, ChevronRight, SlidersHorizontal, Database } from 'lucide-react';
import type { EvaluationTest, ScreenTab, Fragrance } from '../types';

interface HomeScreenProps {
  tests: EvaluationTest[];
  draft: EvaluationTest | null;
  fragrances: Fragrance[];
  onStartNewTest: (initialName?: string) => void;
  onResumeDraft: () => void;
  onSelectTest: (test: EvaluationTest) => void;
  onNavigateTab: (tab: ScreenTab) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  tests,
  draft,
  onStartNewTest,
  onResumeDraft,
  onSelectTest,
  onNavigateTab,
}) => {
  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Top Header */}
      <header className="flex items-start justify-between pt-3 pb-1">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-text-primary">
            Home
          </h1>
          <p className="text-[11px] font-semibold tracking-wider uppercase text-text-muted mt-1">
            Personal Scent Journal
          </p>
          <p className="text-[13px] text-text-secondary">
            {tests.length} impressions captured
          </p>
        </div>

        {/* Quick Access Utility Actions (never profile/login icons) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('fragrances')}
            title="Scent Categories"
            aria-label="Scent Categories"
            className="w-10 h-10 rounded-xl bg-bg-surface hover:bg-bg-elevated border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors shadow-sm"
          >
            <Layers className="w-4 h-4 text-accent-soft" />
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('compare_data')}
            title="Export & Vault"
            aria-label="Export & Vault"
            className="w-10 h-10 rounded-xl bg-bg-surface hover:bg-bg-elevated border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors shadow-sm"
          >
            <Database className="w-4 h-4 text-accent-soft" />
          </button>
        </div>
      </header>

      {/* Start New Test Primary Card */}
      <section>
        <div
          onClick={() => onStartNewTest()}
          className="relative overflow-hidden cursor-pointer rounded-2xl p-5 bg-gradient-to-br from-[#70020F] via-[#52010B] to-[#2B0106] border border-[#8F0415]/40 shadow-elevated transition-transform active:scale-[0.99] group"
        >
          {/* Subtle Decorative Background Glow */}
          <div className="absolute -right-8 -bottom-8 w-36 h-36 bg-[#9E0B1E]/30 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between gap-4 relative z-10">
            <div className="space-y-1.5 flex-1">
              <div className="flex items-center gap-2 text-accent-soft">
                <Beaker className="w-5 h-5 text-accent-soft stroke-[2.2]" />
                <h2 className="font-serif text-xl font-semibold text-text-primary group-hover:text-accent-soft transition-colors">
                  Start New Test
                </h2>
              </div>
              <p className="text-[13px] text-text-primary/80 leading-relaxed max-w-[230px]">
                Capture first impressions in-store or track dry-down at home.
              </p>
            </div>

            {/* Bottle Mock Illustration */}
            <div className="w-16 h-16 rounded-xl bg-[#221A1D]/80 border border-white/10 flex items-center justify-center p-1.5 shadow-inner shrink-0">
              <div className="w-full h-full rounded-lg bg-gradient-to-b from-[#3A242B] to-[#1A0E12] flex flex-col items-center justify-center">
                <div className="w-4 h-2 bg-accent-soft/40 rounded-t-sm mb-0.5" />
                <div className="w-8 h-8 rounded-sm bg-accent-primary/60 border border-accent-soft/30 flex items-center justify-center text-[10px] font-serif text-accent-soft">
                  O
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Draft Banner (Shown only when drafts exist) */}
      {draft && (
        <section aria-label="Unfinished Draft">
          <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle flex items-center justify-between shadow-card">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-xl bg-bg-elevated border border-border-subtle flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4 text-accent-soft" />
              </div>
              <div className="truncate">
                <p className="text-[13px] font-medium text-text-primary truncate">
                  1 Draft · {draft.fragranceName || 'Untitled'}
                </p>
                <p className="text-[11px] text-text-secondary">
                  Last edited {draft.timeString}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onResumeDraft}
              className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-accent-soft text-accent-softText hover:bg-white transition-colors shrink-0 shadow-sm"
            >
              Resume
            </button>
          </div>
        </section>
      )}

      {/* Recent Tests Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-text-primary tracking-tight">
            Recent Tests
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('compare_data')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-bg-surface hover:bg-bg-elevated text-xs font-medium text-text-secondary hover:text-text-primary border border-border-subtle transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-accent-soft" />
            <span>Compare</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {tests.length === 0 ? (
            <div className="p-7 rounded-2xl bg-bg-surface border border-border-subtle text-center space-y-2 shadow-card">
              <p className="font-serif text-base font-semibold text-text-primary">
                Your scent journal is ready.
              </p>
              <p className="text-xs text-text-secondary max-w-[250px] mx-auto leading-relaxed">
                Tap "Start New Test" above to record your first wear test, or visit Vault in Compare to load sample data.
              </p>
            </div>
          ) : (
            tests.map((test) => {
            const isUnrated = test.personalRating === undefined;
            return (
              <div
                key={test.id}
                onClick={() => onSelectTest(test)}
                className="p-3.5 rounded-2xl bg-bg-surface hover:bg-bg-elevated border border-border-subtle cursor-pointer transition-all active:scale-[0.99] flex items-center justify-between gap-3 shadow-card group"
              >
                {/* Left: Thumbnail & Details */}
                <div className="flex items-center gap-3.5 min-w-0">
                  {test.photoUrl ? (
                    <img
                      src={test.photoUrl}
                      alt={test.fragranceName}
                      className="w-12 h-12 rounded-xl object-cover border border-border-subtle shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-bg-elevated border border-border-subtle flex items-center justify-center shrink-0 overflow-hidden">
                      <div className="w-6 h-8 rounded-sm bg-accent-primary/20 border border-border-subtle flex flex-col items-center justify-center">
                        <div className="w-2 h-1 bg-accent-soft/40 rounded-t-sm mb-0.5" />
                        <div className="w-4 h-4 rounded-sm bg-accent-primary/50 text-[8px] font-serif text-accent-soft flex items-center justify-center">
                          {test.fragranceName[0]}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="font-serif text-[15px] font-medium text-text-primary group-hover:text-accent-soft transition-colors truncate">
                      {test.fragranceName}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[12px] text-text-secondary">
                        {test.date}, {test.timeString}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-bg-elevated text-text-secondary border border-border-subtle">
                        {test.mode === 'shop' ? 'Shop' : 'Home'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Honest Rating badge or Unrated */}
                <div className="shrink-0 flex items-center gap-1">
                  {isUnrated ? (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-state-unrated text-state-unratedText border border-border-subtle/80">
                      Unrated
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[12px] font-semibold bg-bg-elevated text-text-primary border border-border-subtle flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-accent-soft text-accent-soft" />
                      {test.personalRating?.toFixed(1)}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-text-secondary transition-colors" />
                </div>
              </div>
            );
          })
          )}
        </div>
      </section>

      {/* Quick Links Footer Bar */}
      <section className="pt-2">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab('fragrances')}
            className="p-3 rounded-xl bg-bg-surface border border-border-subtle hover:bg-bg-elevated text-left transition-colors"
          >
            <p className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
              Explore
            </p>
            <p className="text-[13px] font-medium text-text-primary mt-0.5 flex items-center justify-between">
              Categories
              <ArrowUpRight className="w-3.5 h-3.5 text-accent-soft" />
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('compare_data')}
            className="p-3 rounded-xl bg-bg-surface border border-border-subtle hover:bg-bg-elevated text-left transition-colors"
          >
            <p className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
              Analyze
            </p>
            <p className="text-[13px] font-medium text-text-primary mt-0.5 flex items-center justify-between">
              Compare
              <ArrowUpRight className="w-3.5 h-3.5 text-accent-soft" />
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('compare_data')}
            className="p-3 rounded-xl bg-bg-surface border border-border-subtle hover:bg-bg-elevated text-left transition-colors"
          >
            <p className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
              Backup
            </p>
            <p className="text-[13px] font-medium text-text-primary mt-0.5 flex items-center justify-between">
              Vault & PDF
              <ArrowUpRight className="w-3.5 h-3.5 text-accent-soft" />
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
