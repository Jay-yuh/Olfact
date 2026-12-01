import React, { useState } from 'react';
import { Plus, Star, Tag, Check, Trash2, Edit3 } from 'lucide-react';
import type { Fragrance, ScentCategory, EvaluationTest } from '../types';

interface FragranceCategoriesScreenProps {
  fragrances: Fragrance[];
  categories: ScentCategory[];
  tests: EvaluationTest[];
  selectedFragranceId?: string;
  onTestAgain: (fragranceName: string) => void;
  onSelectFragrance: (id: string) => void;
  onEditTest?: (test: EvaluationTest) => void;
  onDeleteTest?: (testId: string) => void;
  onDeleteFragrance?: (fragranceId: string) => void;
  onCreateCategory?: (name: string, description?: string) => Promise<void>;
  onRenameCategory?: (categoryId: string, newName: string, newDesc?: string) => Promise<void>;
  onDeleteCategory?: (categoryId: string) => Promise<void>;
  onToggleCategoryFragrance?: (categoryId: string, fragranceId: string) => Promise<void>;
}

export const FragranceCategoriesScreen: React.FC<FragranceCategoriesScreenProps> = ({
  fragrances,
  categories,
  tests,
  selectedFragranceId,
  onTestAgain,
  onSelectFragrance,
  onEditTest,
  onDeleteTest,
  onDeleteFragrance,
  onCreateCategory,
  onRenameCategory,
  onDeleteCategory,
  onToggleCategoryFragrance,
}) => {
  const [activeTab, setActiveTab] = useState<'fragrance' | 'categories'>('fragrance');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');

  // Active fragrance to view
  const currentFragrance =
    fragrances.find((f) => f.id === selectedFragranceId) || fragrances[0];

  // Tests for current fragrance sorted newest first
  const fragranceTests = tests
    .filter(
      (t) =>
        t.fragranceId === currentFragrance?.id ||
        t.fragranceName.toLowerCase() === currentFragrance?.name.toLowerCase()
    )
    .sort((a, b) => (b.testNumber || 0) - (a.testNumber || 0));

  // Categories this fragrance belongs to
  const fragranceCategories = categories.filter((c) =>
    currentFragrance ? c.fragranceIds.includes(currentFragrance.id) : false
  );

  const handleToggleFragrance = async (catId: string, fragId: string) => {
    if (onToggleCategoryFragrance) {
      await onToggleCategoryFragrance(catId, fragId);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    if (onCreateCategory) {
      await onCreateCategory(newCatName.trim(), newCatDesc.trim() || undefined);
    }

    setNewCatName('');
    setNewCatDesc('');
    setIsAddingCategory(false);
  };

  const handleDeleteFragrance = () => {
    if (!currentFragrance || !onDeleteFragrance) return;
    if (window.confirm(`Delete "${currentFragrance.name}" and all ${fragranceTests.length} associated wear tests?`)) {
      onDeleteFragrance(currentFragrance.id);
    }
  };

  return (
    <div className="space-y-5 pb-24 animate-fade-in">
      {/* Top Header */}
      <header className="pt-2 pb-1">
        <h1 className="font-serif text-2xl font-semibold text-text-primary">
          Fragrance & Categories
        </h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Archived bottles, test timelines, and many-to-many scent collections
        </p>
      </header>

      {/* Sub-view Segmented Toggle */}
      <div className="bg-bg-surface p-1 rounded-2xl border border-border-subtle flex gap-1 shadow-card">
        <button
          type="button"
          onClick={() => setActiveTab('fragrance')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'fragrance'
              ? 'bg-bg-elevated text-accent-soft border border-accent-primary/60 shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Fragrance Detail
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'categories'
              ? 'bg-bg-elevated text-accent-soft border border-accent-primary/60 shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Scent Collections ({categories.length})
        </button>
      </div>

      {activeTab === 'fragrance' ? (
        <div className="space-y-5">
          {/* Fragrance Picker Carousel / Horizontal Strip */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Select Fragrance ({fragrances.length})
            </span>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {fragrances.map((f) => {
                const isSelected = f.id === currentFragrance?.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => onSelectFragrance(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium shrink-0 transition-all border ${
                      isSelected
                        ? 'bg-accent-soft text-accent-softText border-accent-primary font-semibold shadow-sm'
                        : 'bg-bg-surface text-text-secondary border-border-subtle hover:text-text-primary'
                    }`}
                  >
                    {f.name}
                  </button>
                );
              })}
            </div>
          </div>

          {currentFragrance ? (
            <>
              {/* Bottle Hero Card */}
              <div className="p-5 rounded-2xl bg-bg-surface border border-border-subtle shadow-card space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-accent-soft uppercase tracking-wider block">
                      {currentFragrance.brand || 'Artisan House'}
                    </span>
                    <h2 className="font-serif text-2xl font-semibold text-text-primary leading-tight truncate">
                      {currentFragrance.name}
                    </h2>
                    {currentFragrance.concentration && (
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-medium bg-bg-elevated text-text-secondary border border-border-subtle">
                        {currentFragrance.concentration}
                      </span>
                    )}
                  </div>

                  {/* Bottle Photo or Illustration */}
                  <div className="relative group shrink-0">
                    {currentFragrance.photoUrl ? (
                      <img
                        src={currentFragrance.photoUrl}
                        alt={currentFragrance.name}
                        className="w-16 h-20 rounded-2xl object-cover border border-border-subtle shadow-inner"
                      />
                    ) : (
                      <div className="w-16 h-20 rounded-2xl bg-bg-elevated border border-border-subtle flex flex-col items-center justify-center p-2">
                        <div className="w-6 h-3 bg-accent-soft/40 rounded-t-sm" />
                        <div className="w-10 h-11 bg-accent-primary/40 border border-accent-soft/30 rounded-md flex items-center justify-center font-serif text-accent-soft text-sm mt-0.5">
                          {currentFragrance.name[0]}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Latest Key Impression Quote */}
                {currentFragrance.latestImpression && (
                  <div className="p-3 rounded-xl bg-bg-elevated border-l-2 border-accent-primary text-xs italic text-text-secondary leading-relaxed">
                    "{currentFragrance.latestImpression}"
                  </div>
                )}

                {/* Scent Categories Chips */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-medium text-text-muted flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Categories
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {fragranceCategories.length > 0 ? (
                      fragranceCategories.map((c) => (
                        <span
                          key={c.id}
                          className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-bg-elevated text-accent-soft border border-border-subtle"
                        >
                          {c.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-text-muted italic">
                        No categories assigned yet
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons: + Test Again and Delete Fragrance */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onTestAgain(currentFragrance.name)}
                    className="flex-1 h-11 rounded-xl bg-accent-primary hover:bg-accent-primaryHover text-text-primary text-xs font-semibold flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(112,2,15,0.4)] transition-all active:scale-[0.99]"
                  >
                    <Plus className="w-4 h-4 text-accent-soft" />
                    <span>+ Test Again ({fragranceTests.length} recorded)</span>
                  </button>

                  {onDeleteFragrance && (
                    <button
                      type="button"
                      onClick={handleDeleteFragrance}
                      title="Delete Fragrance Archive"
                      className="w-11 h-11 rounded-xl bg-bg-elevated hover:bg-[#2A1215] text-text-muted hover:text-state-danger border border-border-subtle hover:border-state-danger/30 flex items-center justify-center transition-colors"
                      aria-label="Delete Fragrance"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Stacked Wear Tests History */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-text-primary tracking-tight">
                    Wear Test History ({fragranceTests.length})
                  </h3>
                  <span className="text-xs text-text-muted">Chronological</span>
                </div>

                {fragranceTests.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-bg-surface border border-border-subtle text-center text-text-muted text-xs">
                    No tests recorded for this fragrance yet. Tap "+ Test Again" above to record one!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {fragranceTests.map((t) => {
                      const isUnrated = t.personalRating === undefined;
                      return (
                        <div
                          key={t.id}
                          className="p-4 rounded-2xl bg-bg-surface border border-border-subtle shadow-card space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-bg-elevated text-accent-soft border border-border-subtle">
                                  Test #{t.testNumber}
                                </span>
                                <span className="text-xs text-text-secondary">
                                  {t.date} · {t.mode === 'shop' ? 'Shop Blotter' : 'Home Skin Wear'}
                                </span>
                              </div>
                              {(t.setting || t.longevityNotes) && (
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  {t.setting && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-bg-elevated text-accent-soft border border-border-subtle/80">
                                      {t.setting}
                                    </span>
                                  )}
                                  {t.longevityNotes && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-bg-elevated text-text-secondary border border-border-subtle/80">
                                      {t.longevityNotes}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {isUnrated ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-state-unrated text-state-unratedText">
                                  Unrated
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-bg-elevated text-text-primary flex items-center gap-1 border border-border-subtle">
                                  <Star className="w-3 h-3 fill-accent-soft text-accent-soft" />
                                  {t.personalRating?.toFixed(1)}
                                </span>
                              )}

                              {/* Edit Test Button */}
                              {onEditTest && (
                                <button
                                  type="button"
                                  onClick={() => onEditTest(t)}
                                  title="Edit this test"
                                  className="p-1 rounded text-text-secondary hover:text-text-primary hover:bg-bg-elevated transition-colors"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Delete Test Button */}
                              {onDeleteTest && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Delete Test #${t.testNumber}?`)) {
                                      onDeleteTest(t.id);
                                    }
                                  }}
                                  title="Delete this test"
                                  className="p-1 rounded text-text-muted hover:text-state-danger hover:bg-bg-elevated transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {t.review && (
                            <p className="text-xs text-text-primary/90 leading-relaxed">
                              {t.review}
                            </p>
                          )}

                          {/* Quick Perception Indicators */}
                          <div className="grid grid-cols-4 gap-1.5 pt-1 text-center">
                            <div className="p-1.5 rounded-lg bg-bg-elevated">
                              <span className="block text-[9px] uppercase font-semibold text-text-muted">
                                Sweet
                              </span>
                              <span className="text-[11px] font-medium text-text-secondary">
                                {t.perceptions.sweetness !== undefined
                                  ? `${t.perceptions.sweetness}%`
                                  : 'Unrated'}
                              </span>
                            </div>
                            <div className="p-1.5 rounded-lg bg-bg-elevated">
                              <span className="block text-[9px] uppercase font-semibold text-text-muted">
                                Fresh
                              </span>
                              <span className="text-[11px] font-medium text-text-secondary">
                                {t.perceptions.freshness !== undefined
                                  ? `${t.perceptions.freshness}%`
                                  : 'Unrated'}
                              </span>
                            </div>
                            <div className="p-1.5 rounded-lg bg-bg-elevated">
                              <span className="block text-[9px] uppercase font-semibold text-text-muted">
                                Warmth
                              </span>
                              <span className="text-[11px] font-medium text-text-secondary">
                                {t.perceptions.warmth !== undefined
                                  ? `${t.perceptions.warmth}%`
                                  : 'Unrated'}
                              </span>
                            </div>
                            <div className="p-1.5 rounded-lg bg-bg-elevated">
                              <span className="block text-[9px] uppercase font-semibold text-text-muted">
                                Project
                              </span>
                              <span className="text-[11px] font-medium text-text-secondary">
                                {t.perceptions.intensity !== undefined
                                  ? `${t.perceptions.intensity}%`
                                  : 'Unrated'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-8 rounded-2xl bg-bg-surface border border-border-subtle text-center text-text-muted text-xs">
              No fragrances in journal yet.
            </div>
          )}
        </div>
      ) : (
        /* Categories Management View */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary">
              Organize scents into many-to-many custom themes
            </span>
            <button
              type="button"
              onClick={() => setIsAddingCategory(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-accent-primary text-text-primary text-xs font-semibold hover:bg-accent-primaryHover transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Category</span>
            </button>
          </div>

          {isAddingCategory && (
            <form
              onSubmit={handleCreateCategory}
              className="p-4 rounded-2xl bg-bg-surface border border-accent-primary/60 shadow-card space-y-2.5 animate-fade-in"
            >
              <h4 className="font-serif text-sm font-semibold text-text-primary">
                Create Scent Category
              </h4>
              <input
                type="text"
                autoFocus
                placeholder="Category name (e.g., Rainy Day Comfort)..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-bg-elevated border border-border-subtle text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
              />
              <input
                type="text"
                placeholder="Description / note profiles (optional)..."
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-bg-elevated border border-border-subtle text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary"
              />
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(false)}
                  className="px-3 h-9 rounded-xl bg-bg-elevated text-text-secondary text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 h-9 rounded-xl bg-accent-soft text-accent-softText text-xs font-semibold"
                >
                  Save Category
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="p-4 rounded-2xl bg-bg-surface border border-border-subtle shadow-card space-y-3"
              >
                {editingCategoryId === cat.id ? (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!editCatName.trim() || !onRenameCategory) return;
                      await onRenameCategory(cat.id, editCatName.trim(), editCatDesc.trim());
                      setEditingCategoryId(null);
                    }}
                    className="p-3 rounded-xl bg-bg-elevated border border-accent-primary/60 space-y-2"
                  >
                    <input
                      type="text"
                      value={editCatName}
                      onChange={(e) => setEditCatName(e.target.value)}
                      placeholder="Category name..."
                      className="w-full h-9 px-2.5 rounded-lg bg-bg-surface border border-border-subtle text-xs text-text-primary focus:outline-none focus:border-accent-primary"
                    />
                    <input
                      type="text"
                      value={editCatDesc}
                      onChange={(e) => setEditCatDesc(e.target.value)}
                      placeholder="Description (optional)..."
                      className="w-full h-9 px-2.5 rounded-lg bg-bg-surface border border-border-subtle text-xs text-text-primary focus:outline-none focus:border-accent-primary"
                    />
                    <div className="flex justify-end gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingCategoryId(null)}
                        className="px-2.5 h-8 rounded-lg text-xs text-text-secondary hover:text-text-primary"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 h-8 rounded-lg bg-accent-soft text-accent-softText text-xs font-semibold"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5 flex-1 pr-2">
                      <h3 className="font-serif text-base font-semibold text-text-primary">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="text-xs text-text-secondary">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-bg-elevated text-accent-soft border border-border-subtle">
                        {cat.fragranceIds.length}
                      </span>
                      {onRenameCategory && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategoryId(cat.id);
                            setEditCatName(cat.name);
                            setEditCatDesc(cat.description || '');
                          }}
                          title="Rename Category"
                          className="p-1 text-text-muted hover:text-text-primary transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onDeleteCategory && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete category "${cat.name}"? Fragrances and wear tests will not be deleted.`)) {
                              onDeleteCategory(cat.id);
                            }
                          }}
                          title="Delete category (never deletes fragrances)"
                          className="p-1 text-text-muted hover:text-state-danger transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Fragrance Membership Toggles */}
                <div className="pt-2 border-t border-border-subtle space-y-2">
                  <span className="text-[11px] font-medium text-text-muted block">
                    Assigned Fragrances (tap to link/unlink):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {fragrances.map((frag) => {
                      const isMember = cat.fragranceIds.includes(frag.id);
                      return (
                        <button
                          key={frag.id}
                          type="button"
                          onClick={() => handleToggleFragrance(cat.id, frag.id)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 border ${
                            isMember
                              ? 'bg-accent-soft text-accent-softText border-accent-primary font-semibold'
                              : 'bg-bg-elevated text-text-secondary border-border-subtle hover:text-text-primary'
                          }`}
                        >
                          {isMember && <Check className="w-3 h-3 stroke-[2.5]" />}
                          {frag.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
