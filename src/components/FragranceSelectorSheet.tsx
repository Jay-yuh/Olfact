import React, { useMemo, useState } from 'react';
import { X, Check, BookOpen, Sparkles } from 'lucide-react';
import type { EvaluationTest, Fragrance } from '../types';

export interface ExportScopeSelection {
  mode: 'all' | 'single';
  fragrance?: Fragrance;
  tests: EvaluationTest[];
}

interface FragranceSelectorSheetProps {
  fragrances: Fragrance[];
  tests: EvaluationTest[];
  isOpen: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: (selection: ExportScopeSelection) => void;
  onClose: () => void;
}

interface FragranceWithTests {
  fragrance: Fragrance;
  tests: EvaluationTest[];
}

export const FragranceSelectorSheet: React.FC<FragranceSelectorSheetProps> = ({
  fragrances,
  tests,
  isOpen,
  title,
  confirmLabel,
  onConfirm,
  onClose,
}) => {
  const savedTests = useMemo(
    () => tests.filter((t) => !t.isDraft),
    [tests]
  );

  // Build list of fragrances that actually have saved tests
  const fragrancesWithTests: FragranceWithTests[] = useMemo(() => {
    const items: FragranceWithTests[] = [];
    const matchedTestIds = new Set<string>();

    for (const f of fragrances) {
      const matchingTests = savedTests.filter(
        (t) =>
          t.fragranceId === f.id ||
          t.fragranceName.toLowerCase() === f.name.toLowerCase()
      );
      if (matchingTests.length > 0) {
        matchingTests.forEach((t) => matchedTestIds.add(t.id));
        items.push({
          fragrance: f,
          tests: [...matchingTests].sort((a, b) => a.testNumber - b.testNumber),
        });
      }
    }

    // Fallback in case any saved test references a fragrance not in the fragrances array
    const unmatched = savedTests.filter((t) => !matchedTestIds.has(t.id));
    if (unmatched.length > 0) {
      const byName = new Map<string, EvaluationTest[]>();
      for (const t of unmatched) {
        const key = t.fragranceId || t.fragranceName.toLowerCase();
        const group = byName.get(key) ?? [];
        group.push(t);
        byName.set(key, group);
      }
      for (const [, group] of byName) {
        const first = group[0];
        items.push({
          fragrance: {
            id: first.fragranceId,
            name: first.fragranceName,
            brand: first.brand,
            concentration: first.concentration,
            categoryIds: [],
            testIds: group.map((t) => t.id),
          },
          tests: [...group].sort((a, b) => a.testNumber - b.testNumber),
        });
      }
    }

    return items;
  }, [fragrances, savedTests]);

  const [scope, setScope] = useState<'all' | 'single'>('all');
  const [selectedFragranceId, setSelectedFragranceId] = useState<string>(
    () => fragrancesWithTests[0]?.fragrance.id ?? ''
  );

  if (!isOpen) return null;

  const isEmpty = savedTests.length === 0;
  const activeFragranceId =
    selectedFragranceId || fragrancesWithTests[0]?.fragrance.id || '';
  const selectedEntry = fragrancesWithTests.find(
    (item) => item.fragrance.id === activeFragranceId
  );

  const canConfirm =
    !isEmpty && (scope === 'all' || Boolean(selectedEntry));

  const handleConfirm = () => {
    if (!canConfirm) return;
    if (scope === 'all') {
      onConfirm({
        mode: 'all',
        tests: savedTests,
      });
    } else if (selectedEntry) {
      onConfirm({
        mode: 'single',
        fragrance: selectedEntry.fragrance,
        tests: selectedEntry.tests,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm animate-fade-in">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div className="relative w-full max-w-[430px] max-h-[82vh] rounded-t-3xl bg-bg-surface border-t border-border-subtle flex flex-col shadow-2xl">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border-subtle" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border-subtle">
          <div>
            <h2 className="font-serif text-base font-semibold text-text-primary">
              {title}
            </h2>
            <p className="text-[11px] text-text-secondary mt-0.5">
              {isEmpty
                ? 'No saved evaluations yet'
                : `${savedTests.length} evaluation${savedTests.length !== 1 ? 's' : ''} across ${fragrancesWithTests.length} fragrance${fragrancesWithTests.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {isEmpty ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
              <BookOpen className="w-10 h-10 text-text-secondary opacity-40" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-text-primary">
                  Your journal is empty
                </p>
                <p className="text-xs text-text-secondary max-w-[260px]">
                  Save at least one fragrance test before generating a PDF or printable report.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Scope Option 1: All Fragrances (Full Journal) */}
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${scope === 'all'
                  ? 'bg-accent-primary/15 border-accent-primary'
                  : 'bg-bg-elevated border-border-subtle hover:border-accent-primary/40'
                  }`}
              >
                <div className="min-w-0 flex-1 mr-3">
                  <span className="text-sm font-semibold text-text-primary block">
                    All Fragrances (Full Journal)
                  </span>
                  <span className="text-[11px] text-text-secondary">
                    Complete archive of all {savedTests.length} saved test{savedTests.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${scope === 'all'
                    ? 'bg-accent-primary border-accent-primary'
                    : 'border-border-subtle'
                    }`}
                >
                  {scope === 'all' && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>

              {/* Scope Option 2: Single Fragrance */}
              <button
                type="button"
                onClick={() => {
                  setScope('single');
                  if (!selectedFragranceId && fragrancesWithTests[0]) {
                    setSelectedFragranceId(fragrancesWithTests[0].fragrance.id);
                  }
                }}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all text-left ${scope === 'single'
                  ? 'bg-accent-primary/15 border-accent-primary'
                  : 'bg-bg-elevated border-border-subtle hover:border-accent-primary/40'
                  }`}
              >
                <div className="min-w-0 flex-1 mr-3">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-accent-soft shrink-0" />
                    <span className="text-sm font-semibold text-text-primary">
                      Single Fragrance
                    </span>
                  </div>
                  <span className="text-[11px] text-text-secondary block mt-0.5">
                    Dedicated report for one perfume and all of its tests
                  </span>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${scope === 'single'
                    ? 'bg-accent-primary border-accent-primary'
                    : 'border-border-subtle'
                    }`}
                >
                  {scope === 'single' && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>

              {/* Single Fragrance Picker List */}
              {scope === 'single' && (
                <div className="pt-1 space-y-2">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-text-secondary px-1">
                    Choose a fragrance
                  </p>
                  <div className="space-y-1.5">
                    {fragrancesWithTests.map(({ fragrance, tests: fragTests }) => {
                      const isChosen = activeFragranceId === fragrance.id;
                      const meta = [fragrance.brand, fragrance.concentration]
                        .filter(Boolean)
                        .join(' · ');

                      return (
                        <button
                          key={fragrance.id}
                          type="button"
                          onClick={() => setSelectedFragranceId(fragrance.id)}
                          className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left ${isChosen
                            ? 'bg-[#281519] border-accent-soft/60'
                            : 'bg-bg-primary/60 border-border-subtle hover:border-border-subtle/80'
                            }`}
                        >
                          <div className="min-w-0 flex-1 mr-3">
                            <span className="font-serif text-sm font-semibold text-text-primary block truncate">
                              {fragrance.name}
                            </span>
                            <span className="text-[11px] text-text-secondary block truncate">
                              {meta ? `${meta} · ` : ''}
                              {fragTests.length} test{fragTests.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 ${isChosen
                              ? 'bg-accent-primary text-text-primary'
                              : 'bg-bg-elevated text-text-secondary border border-border-subtle'
                              }`}
                          >
                            {isChosen ? 'Selected' : `${fragTests.length}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer / Confirm Bar */}
        <div className="px-4 py-4 border-t border-border-subtle safe-bottom">
          {isEmpty ? (
            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-bg-elevated hover:bg-[#2C2024] text-text-primary text-sm font-medium border border-border-subtle transition-colors"
            >
              Close
            </button>
          ) : (
            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className="w-full h-12 rounded-xl bg-accent-primary hover:bg-accent-primaryHover disabled:opacity-50 text-text-primary text-sm font-semibold transition-all active:scale-[0.99] shadow-[0_0_12px_rgba(112,2,15,0.4)]"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
