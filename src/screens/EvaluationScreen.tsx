import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, Camera, Plus, Trash2, AlertCircle, X, Edit3, Loader2 } from 'lucide-react';
import type { EvaluationTest, EvaluationMode, Concentration, Fragrance, HomeCheckpoint } from '../types';
import { ModeToggle } from '../components/ModeToggle';
import { PerceptionSlider } from '../components/PerceptionSlider';
import { RatingSelector } from '../components/RatingSelector';
import { TagSelector } from '../components/TagSelector';
import { DEFAULT_SUGGESTIONS } from '../constants/tags';
import { CancelSheet } from '../components/CancelSheet';
import { compressBottlePhoto } from '../utils/imageCompressor';

interface EvaluationScreenProps {
  existingTest?: EvaluationTest | null;
  existingFragrances: Fragrance[];
  customTags?: string[];
  onAddCustomTag?: (tag: string) => void;
  onSave: (test: EvaluationTest) => void;
  onSaveDraft: (draft: EvaluationTest) => void;
  onAutoSaveDraft?: (draft: EvaluationTest) => void;
  onDiscard: () => void;
  onCancel: () => void;
  onDeleteTest?: (testId: string) => void;
}

const CONCENTRATIONS: Concentration[] = [
  'EDT',
  'EDP',
  'Parfum',
  'Extrait',
  'Cologne',
  'Aftershave',
  'Oil',
  'Other',
];

export const EvaluationScreen: React.FC<EvaluationScreenProps> = ({
  existingTest,
  existingFragrances,
  customTags = [],
  onAddCustomTag,
  onSave,
  onSaveDraft,
  onAutoSaveDraft,
  onDiscard,
  onCancel,
  onDeleteTest,
}) => {
  const isEditingFinishedTest = Boolean(existingTest && !existingTest.isDraft);

  // Form State
  const [mode, setMode] = useState<EvaluationMode>(existingTest?.mode || 'shop');
  const [fragranceName, setFragranceName] = useState(existingTest?.fragranceName || '');
  const [brand, setBrand] = useState(existingTest?.brand || '');
  const [concentration, setConcentration] = useState<Concentration | undefined>(
    existingTest?.concentration
  );
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(existingTest?.photoUrl);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const [tags, setTags] = useState<string[]>(existingTest?.tags || []);
  const [sweetness, setSweetness] = useState<number | undefined>(
    existingTest?.perceptions.sweetness
  );
  const [freshness, setFreshness] = useState<number | undefined>(
    existingTest?.perceptions.freshness
  );
  const [warmth, setWarmth] = useState<number | undefined>(
    existingTest?.perceptions.warmth
  );
  const [intensity, setIntensity] = useState<number | undefined>(
    existingTest?.perceptions.intensity
  );
  const [personalRating, setPersonalRating] = useState<number | undefined>(
    existingTest?.personalRating
  );
  const [review, setReview] = useState(existingTest?.review || '');
  const [setting, setSetting] = useState<string>(existingTest?.setting || '');
  const [longevityNotes, setLongevityNotes] = useState<string>(existingTest?.longevityNotes || '');
  const [checkpoints, setCheckpoints] = useState<HomeCheckpoint[]>(
    existingTest?.checkpoints || [
      { id: '1', timeLabel: 'Opening (0–15m)', notes: '' },
      { id: '2', timeLabel: 'Mid-wear (1–2h)', notes: '' },
      { id: '3', timeLabel: 'Dry-down (4h+)', notes: '' },
    ]
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Repeat test detection: derived state during render
  const trimmedName = fragranceName.trim().toLowerCase();
  const repeatMatch =
    trimmedName.length > 1
      ? existingFragrances.find((f) => f.name.toLowerCase() === trimmedName) || null
      : null;

  const [isCancelSheetOpen, setIsCancelSheetOpen] = useState(false);
  const [validationError, setValidationError] = useState('');

  // Handle photo upload and compression
  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressingPhoto(true);
      const compressedDataUrl = await compressBottlePhoto(file, 720, 0.78);
      setPhotoUrl(compressedDataUrl);
    } catch (err) {
      console.error('Photo compression error:', err);
    } finally {
      setIsCompressingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddCheckpoint = () => {
    const newId = Date.now().toString();
    setCheckpoints([
      ...checkpoints,
      { id: newId, timeLabel: `Drydown (${checkpoints.length * 2}h)`, notes: '' },
    ]);
  };

  const handleUpdateCheckpoint = (id: string, field: 'timeLabel' | 'notes', val: string) => {
    setCheckpoints(
      checkpoints.map((cp) => (cp.id === id ? { ...cp, [field]: val } : cp))
    );
  };

  const handleRemoveCheckpoint = (id: string) => {
    setCheckpoints(checkpoints.filter((cp) => cp.id !== id));
  };

  const constructTestData = (isDraft: boolean): EvaluationTest => {
    const now = new Date();

    // Determine test number: if editing, keep existing. If new test for existing fragrance, increment.
    let testNum = existingTest?.testNumber || 1;
    if (!isEditingFinishedTest && repeatMatch) {
      testNum = repeatMatch.testIds.length + 1;
    }

    return {
      id: existingTest?.id || `test-${Date.now()}`,
      fragranceId: existingTest?.fragranceId || (repeatMatch ? repeatMatch.id : `frag-${Date.now()}`),
      fragranceName: fragranceName.trim() || 'Untitled Fragrance',
      brand: brand.trim() || (repeatMatch?.brand || undefined),
      concentration: concentration || (repeatMatch?.concentration || undefined),
      mode,
      testNumber: testNum,
      date: existingTest?.date || 'Today',
      timeString: existingTest?.timeString || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      photoUrl,
      tags,
      perceptions: {
        sweetness,
        freshness,
        warmth,
        intensity,
      },
      personalRating,
      review: review.trim() || undefined,
      setting: mode === 'home' ? (setting.trim() || undefined) : undefined,
      longevityNotes: mode === 'home' ? (longevityNotes.trim() || undefined) : undefined,
      checkpoints: mode === 'home' ? checkpoints : undefined,
      isDraft,
      createdAt: existingTest?.createdAt || now.toISOString(),
      updatedAt: now.toISOString(),
    };
  };

  // Draft auto-save (debounced 750ms)
  useEffect(() => {
    // Only auto-save if we are not editing an already completed test
    if (isEditingFinishedTest) return;

    if (!fragranceName.trim() && tags.length === 0 && !review.trim() && !photoUrl) {
      return;
    }

    const timer = setTimeout(() => {
      const now = new Date();
      let testNum = existingTest?.testNumber || 1;
      if (!isEditingFinishedTest && repeatMatch) {
        testNum = repeatMatch.testIds.length + 1;
      }
      const draftData: EvaluationTest = {
        id: existingTest?.id || `test-${Date.now()}`,
        fragranceId: existingTest?.fragranceId || (repeatMatch ? repeatMatch.id : `frag-${Date.now()}`),
        fragranceName: fragranceName.trim() || 'Untitled Fragrance',
        brand: brand.trim() || (repeatMatch?.brand || undefined),
        concentration: concentration || (repeatMatch?.concentration || undefined),
        mode,
        testNumber: testNum,
        date: existingTest?.date || 'Today',
        timeString: existingTest?.timeString || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        photoUrl,
        tags,
        perceptions: {
          sweetness,
          freshness,
          warmth,
          intensity,
        },
        personalRating,
        review: review.trim() || undefined,
        setting: mode === 'home' ? (setting.trim() || undefined) : undefined,
        longevityNotes: mode === 'home' ? (longevityNotes.trim() || undefined) : undefined,
        checkpoints: mode === 'home' ? checkpoints : undefined,
        isDraft: true,
        createdAt: existingTest?.createdAt || now.toISOString(),
        updatedAt: now.toISOString(),
      };
      onAutoSaveDraft?.(draftData);
    }, 750);

    return () => clearTimeout(timer);
  }, [
    fragranceName,
    brand,
    concentration,
    mode,
    tags,
    sweetness,
    freshness,
    warmth,
    intensity,
    personalRating,
    review,
    setting,
    longevityNotes,
    checkpoints,
    photoUrl,
    isEditingFinishedTest,
    existingTest,
    repeatMatch,
    onAutoSaveDraft,
  ]);

  const handleSave = () => {
    if (!fragranceName.trim()) {
      setValidationError('Fragrance name is required.');
      return;
    }
    setValidationError('');
    onSave(constructTestData(false));
  };

  const handleDraftSave = () => {
    onSaveDraft(constructTestData(true));
    setIsCancelSheetOpen(false);
  };

  return (
    <div className="space-y-5 pb-28 animate-fade-in">
      {/* Hidden file input for compressed bottle photo upload */}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handlePhotoSelect}
        className="hidden"
      />

      {/* Top Header */}
      <header className="flex items-center justify-between pt-2 pb-1">
        <button
          type="button"
          onClick={() => {
            if (isEditingFinishedTest) {
              onCancel();
            } else if (!fragranceName.trim() && tags.length === 0 && !review.trim() && !photoUrl) {
              onCancel();
            } else {
              setIsCancelSheetOpen(true);
            }
          }}
          className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary text-sm font-medium transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-accent-soft" />
          <span>
            {isEditingFinishedTest
              ? `Editing Test #${existingTest?.testNumber}`
              : 'Fragrance Evaluation'}
          </span>
        </button>

        {isEditingFinishedTest && onDeleteTest && existingTest && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete Test #${existingTest.testNumber} for ${existingTest.fragranceName}?`)) {
                onDeleteTest(existingTest.id);
              }
            }}
            className="p-1.5 rounded-lg text-state-danger hover:bg-[#2A1215] border border-transparent hover:border-state-danger/30 transition-colors"
            title="Delete this wear test"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </header>

      {/* Mode Segmented Control (Shop / Home) */}
      <section>
        <ModeToggle mode={mode} onChange={setMode} />
      </section>

      {/* Repeat Test Alert Banner (if typed name matches existing fragrance) */}
      {repeatMatch && !isEditingFinishedTest && (
        <section className="p-4 rounded-2xl bg-bg-surface border border-accent-primary/70 flex items-start justify-between gap-3 shadow-card animate-fade-in">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent-soft shrink-0 mt-0.5" />
            <div className="text-left text-xs space-y-1">
              <span className="font-serif text-sm font-semibold text-text-primary block">
                You already tested this — want to go again?
              </span>
              <p className="text-text-secondary leading-relaxed">
                "{repeatMatch.name}" has {repeatMatch.testIds.length} existing record{repeatMatch.testIds.length === 1 ? '' : 's'}. This entry will be saved as <span className="text-accent-soft font-semibold">Test #{repeatMatch.testIds.length + 1}</span> without overwriting prior tests.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-accent-soft text-accent-softText shrink-0 shadow-sm">
            Test #{repeatMatch.testIds.length + 1}
          </span>
        </section>
      )}

      {/* Fragrance Metadata Card */}
      <section className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3.5 shadow-card">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[14px] font-medium text-text-primary">
              Fragrance Name
            </label>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#2A1014] text-accent-soft border border-accent-primary/50">
              Required
            </span>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="e.g., Santal 33, Tam Dao..."
              value={fragranceName}
              onChange={(e) => {
                setFragranceName(e.target.value);
                if (validationError) setValidationError('');
              }}
              className="w-full h-12 pl-3.5 pr-11 rounded-xl bg-bg-elevated border border-border-subtle text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors text-sm"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload bottle photo (compressed client-side)"
              aria-label="Upload bottle photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-accent-soft transition-colors p-1"
            >
              {isCompressingPhoto ? (
                <Loader2 className="w-5 h-5 animate-spin text-accent-soft" />
              ) : (
                <Camera className="w-5 h-5" />
              )}
            </button>
          </div>
          {validationError && (
            <p className="text-xs text-state-danger mt-1 font-medium">{validationError}</p>
          )}
        </div>

        {/* Compressed Bottle Photo Preview (if present) */}
        {photoUrl && (
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-bg-elevated border border-border-subtle">
            <img
              src={photoUrl}
              alt="Bottle preview"
              className="w-12 h-12 rounded-lg object-cover border border-border-subtle shrink-0"
            />
            <div className="min-w-0 flex-1">
              <span className="text-xs font-medium text-text-primary block truncate">
                Bottle Photo Attached
              </span>
              <span className="text-[10px] text-text-muted block">
                Compressed for offline storage
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPhotoUrl(undefined)}
              className="p-1 text-text-muted hover:text-state-danger transition-colors"
              title="Remove photo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[13px] font-medium text-text-secondary block mb-1.5">
              Brand (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g., Le Labo"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full h-11 px-3 rounded-xl bg-bg-elevated border border-border-subtle text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors text-sm"
            />
          </div>

          <div>
            <label className="text-[13px] font-medium text-text-secondary block mb-1.5">
              Concentration
            </label>
            <select
              value={concentration || ''}
              onChange={(e) => setConcentration((e.target.value as Concentration) || undefined)}
              className="w-full h-11 px-3 rounded-xl bg-bg-elevated border border-border-subtle text-text-primary focus:outline-none focus:border-accent-primary transition-colors text-sm appearance-none cursor-pointer"
            >
              <option value="">Select...</option>
              {CONCENTRATIONS.map((c) => (
                <option key={c} value={c} className="bg-bg-elevated text-text-primary">
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Impressions & Occasion Card */}
      <section className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-2.5 shadow-card">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-medium text-text-primary">
            Impressions & Occasion
          </h3>
          <span className="text-xs text-text-muted">Optional</span>
        </div>
        <TagSelector
          selectedTags={tags}
          onChange={setTags}
          availableSuggestions={[...DEFAULT_SUGGESTIONS, ...customTags]}
          onAddCustomTag={onAddCustomTag}
        />
      </section>

      {/* Perception Sliders & Rating Card */}
      <section className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-4 shadow-card">
        <div className="flex items-center justify-between border-b border-border-subtle pb-2">
          <h3 className="text-[14px] font-medium text-text-primary">
            Perception
          </h3>
          <span className="text-xs text-text-muted">Tap slider to rate</span>
        </div>

        <PerceptionSlider
          label="Sweetness"
          value={sweetness}
          onChange={setSweetness}
        />
        <PerceptionSlider
          label="Freshness"
          value={freshness}
          onChange={setFreshness}
        />
        <PerceptionSlider
          label="Warmth"
          value={warmth}
          onChange={setWarmth}
        />
        <PerceptionSlider
          label="Intensity"
          value={intensity}
          onChange={setIntensity}
          metricType="intensity"
        />

        <div className="pt-2 border-t border-border-subtle">
          <RatingSelector
            value={personalRating}
            onChange={setPersonalRating}
          />
        </div>
      </section>

      {/* Home Mode Relaxed Wear & Setting Fields (Optional & Skippable) */}
      {mode === 'home' && (
        <section className="space-y-4 animate-fade-in">
          {/* Setting / Atmosphere Card */}
          <div className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[14px] font-medium text-text-primary">
                  Atmosphere & Setting
                </h3>
                <p className="text-[11px] text-text-muted">
                  Where or when are you wearing this?
                </p>
              </div>
              <span className="text-xs text-text-muted">Optional</span>
            </div>

            {/* Quick chips */}
            <div className="flex flex-wrap gap-1.5">
              {[
                'Lounging',
                'Evening',
                'Post-shower',
                'Weekend',
                'Bedtime',
                'Reading',
                'Work from home',
              ].map((chip) => {
                const isSelected = setting === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSetting(isSelected ? '' : chip)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${
                      isSelected
                        ? 'bg-accent-soft text-accent-softText border-accent-primary font-semibold'
                        : 'bg-bg-elevated text-text-secondary border-border-subtle hover:text-text-primary'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Optional custom input */}
            <input
              type="text"
              placeholder="Or type custom setting (e.g., Rainy Sunday reading in bed)..."
              value={setting}
              onChange={(e) => setSetting(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-bg-elevated border border-border-subtle text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors"
            />
          </div>

          {/* Longevity & Sillage Feel Card */}
          <div className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[14px] font-medium text-text-primary">
                  Sillage & Longevity Feel
                </h3>
                <p className="text-[11px] text-text-muted">
                  How does it project and linger around you?
                </p>
              </div>
              <span className="text-xs text-text-muted">Optional</span>
            </div>

            {/* Quick longevity chips */}
            <div className="flex flex-wrap gap-1.5">
              {[
                'Soft skin scent',
                'Moderate trail',
                'Long-lasting (8h+)',
                'Subtle skin aura',
                'Fades to drydown',
              ].map((chip) => {
                const isSelected = longevityNotes === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setLongevityNotes(isSelected ? '' : chip)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all border ${
                      isSelected
                        ? 'bg-accent-soft text-accent-softText border-accent-primary font-semibold'
                        : 'bg-bg-elevated text-text-secondary border-border-subtle hover:text-text-primary'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              placeholder="Or type custom wear notes (e.g., Lingers closely on cashmere)..."
              value={longevityNotes}
              onChange={(e) => setLongevityNotes(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-bg-elevated border border-border-subtle text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors"
            />
          </div>

          {/* Home Wear Evolution Checkpoints (No timers) */}
          <div className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[14px] font-medium text-text-primary">
                  Wear Evolution Checkpoints
                </h3>
                <p className="text-[11px] text-text-muted">
                  Optional stage observations without countdowns or timers
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddCheckpoint}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-accent-soft bg-bg-elevated hover:bg-[#2C2024] border border-border-subtle transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Checkpoint</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {checkpoints.map((cp) => (
                <div
                  key={cp.id}
                  className="p-3 rounded-xl bg-bg-elevated border border-border-subtle space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={cp.timeLabel}
                      onChange={(e) =>
                        handleUpdateCheckpoint(cp.id, 'timeLabel', e.target.value)
                      }
                      className="bg-transparent font-medium text-xs text-accent-soft focus:outline-none border-b border-transparent focus:border-accent-primary"
                    />
                    {checkpoints.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCheckpoint(cp.id)}
                        className="text-text-muted hover:text-state-danger p-1"
                        aria-label="Remove checkpoint"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Stage notes (e.g., sharp cedar gives way to velvety iris)..."
                    value={cp.notes}
                    onChange={(e) =>
                      handleUpdateCheckpoint(cp.id, 'notes', e.target.value)
                    }
                    className="w-full text-xs text-text-primary placeholder:text-text-muted bg-transparent focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Personal Review Card */}
      <section className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-2.5 shadow-card">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-medium text-text-primary">
            Personal Review
          </h3>
          <span className="text-xs text-text-muted">Optional</span>
        </div>
        <textarea
          rows={3}
          placeholder="How does it make you feel? Any memories, textures, or notes..."
          value={review}
          onChange={(e) => setReview(e.target.value)}
          className="w-full p-3 rounded-xl bg-bg-elevated border border-border-subtle text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-primary transition-colors text-sm resize-none"
        />
      </section>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-bg-secondary/95 backdrop-blur-md border-t border-border-subtle p-4 safe-bottom">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (isEditingFinishedTest) {
                onCancel();
              } else {
                setIsCancelSheetOpen(true);
              }
            }}
            className="w-28 h-12 rounded-xl bg-bg-elevated hover:bg-[#2C2024] text-text-primary text-sm font-medium border border-border-subtle transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex-1 h-12 rounded-xl bg-accent-primary hover:bg-accent-primaryHover text-text-primary text-sm font-semibold shadow-[0_0_16px_rgba(112,2,15,0.5)] transition-all active:scale-[0.99] flex items-center justify-center gap-2"
          >
            {isEditingFinishedTest ? (
              <>
                <Edit3 className="w-4 h-4 text-accent-soft" />
                <span>Update Test</span>
              </>
            ) : (
              <span>Save Test</span>
            )}
          </button>
        </div>
      </div>

      {/* Cancel Confirmation Sheet */}
      <CancelSheet
        isOpen={isCancelSheetOpen}
        onClose={() => setIsCancelSheetOpen(false)}
        onSaveDraft={handleDraftSave}
        onDiscard={() => {
          setIsCancelSheetOpen(false);
          onDiscard();
        }}
      />
    </div>
  );
};
