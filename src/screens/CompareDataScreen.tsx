import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X, Star, FileText, Download, ShieldCheck, Database, SlidersHorizontal, Upload, RotateCcw, Trash2 } from 'lucide-react';
import type { EvaluationTest, Fragrance, ScentCategory } from '../types';
import {
  FragranceSelectorSheet,
  type ExportScopeSelection,
} from '../components/FragranceSelectorSheet';
import { PrintJournal } from '../components/PrintJournal';

interface CompareDataScreenProps {
  tests: EvaluationTest[];
  fragrances?: Fragrance[];
  categories?: ScentCategory[];
  onRestoreData?: (data: {
    fragrances: Fragrance[];
    tests: EvaluationTest[];
    categories: ScentCategory[];
    customTags?: string[];
  }) => Promise<void>;
  onLoadSampleData?: () => Promise<void>;
  onClearAllData?: () => Promise<void>;
}

export const CompareDataScreen: React.FC<CompareDataScreenProps> = ({
  tests,
  fragrances = [],
  categories = [],
  onRestoreData,
  onLoadSampleData,
  onClearAllData,
}) => {
  const [activeTab, setActiveTab] = useState<'compare' | 'vault'>('compare');

  // Slot states: indices of tests currently in slot 1, slot 2, slot 3
  const [slot1Id, setSlot1Id] = useState<string>(tests[1]?.id || tests[0]?.id || '');
  const [slot2Id, setSlot2Id] = useState<string>(tests[0]?.id || '');
  const [slot3Id, setSlot3Id] = useState<string>('');

  // Selector modal
  const [activePickerSlot, setActivePickerSlot] = useState<number | null>(null);

  // Fragrance selector sheet for PDF / Print export
  const [exportTarget, setExportTarget] = useState<'pdf' | 'print' | null>(null);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  // Selection queued for print (populated after selector confirms)
  const [printSelection, setPrintSelection] = useState<ExportScopeSelection | null>(null);
  const [shouldTriggerPrint, setShouldTriggerPrint] = useState(false);

  // Trigger window.print() after the print portal renders, and clean up after printing
  useEffect(() => {
    const handleAfterPrint = () => {
      setPrintSelection(null);
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  useEffect(() => {
    if (!shouldTriggerPrint || !printSelection) return;
    const timer = setTimeout(() => {
      window.print();
      setShouldTriggerPrint(false);
    }, 100);
    return () => clearTimeout(timer);
  }, [shouldTriggerPrint, printSelection]);

  // Status message for export buttons
  const [exportNotice, setExportNotice] = useState<string>('');
  const restoreInputRef = useRef<HTMLInputElement>(null);

  const slot1 = tests.find((t) => t.id === slot1Id);
  const slot2 = tests.find((t) => t.id === slot2Id);
  const slot3 = tests.find((t) => t.id === slot3Id);

  const handleSelectSlotTest = (testId: string) => {
    if (activePickerSlot === 1) setSlot1Id(testId);
    if (activePickerSlot === 2) setSlot2Id(testId);
    if (activePickerSlot === 3) setSlot3Id(testId);
    setActivePickerSlot(null);
  };

  const showNotice = (msg: string) => {
    setExportNotice(msg);
    setTimeout(() => setExportNotice(''), 3500);
  };

  /** Called when the fragrance selector sheet confirms a scope */
  const handleSelectorConfirm = async (selection: ExportScopeSelection) => {
    setIsSelectorOpen(false);
    if (exportTarget === 'pdf') {
      try {
        const { generateJournalPDF } = await import('../utils/pdfExporter');
        generateJournalPDF(selection.tests, {
          mode: selection.mode,
          fragrance: selection.fragrance,
        });
        showNotice(
          selection.mode === 'single' && selection.fragrance
            ? `PDF generated for ${selection.fragrance.name}.`
            : 'Full journal PDF generated and downloaded.'
        );
      } catch (err) {
        console.error('PDF export error:', err);
        showNotice('Failed to generate PDF document.');
      }
    } else if (exportTarget === 'print') {
      setPrintSelection(selection);
      setShouldTriggerPrint(true);
      showNotice(
        selection.mode === 'single' && selection.fragrance
          ? `Opening print view for ${selection.fragrance.name}...`
          : 'Opening printable journal view...'
      );
    }
    setExportTarget(null);
  };

  const totalCheckpoints = tests.reduce(
    (sum, t) => sum + (t.checkpoints ? t.checkpoints.length : 0),
    0
  );

  // CSV Export implementation
  const handleDownloadCSV = () => {
    try {
      const headers = [
        'ID',
        'Fragrance Name',
        'Brand',
        'Concentration',
        'Mode',
        'Setting (Home)',
        'Longevity Feel (Home)',
        'Test Number',
        'Date',
        'Time',
        'Rating',
        'Sweetness (0-100)',
        'Freshness (0-100)',
        'Warmth (0-100)',
        'Intensity (0-100)',
        'Tags',
        'Review Notes',
      ];

      const rows = tests.map((t) => [
        `"${t.id}"`,
        `"${t.fragranceName.replace(/"/g, '""')}"`,
        `"${(t.brand || '').replace(/"/g, '""')}"`,
        `"${t.concentration || ''}"`,
        `"${t.mode}"`,
        `"${(t.setting || '').replace(/"/g, '""')}"`,
        `"${(t.longevityNotes || '').replace(/"/g, '""')}"`,
        t.testNumber,
        `"${t.date}"`,
        `"${t.timeString}"`,
        t.personalRating !== undefined ? t.personalRating : 'Unrated',
        t.perceptions.sweetness !== undefined ? t.perceptions.sweetness : 'Unrated',
        t.perceptions.freshness !== undefined ? t.perceptions.freshness : 'Unrated',
        t.perceptions.warmth !== undefined ? t.perceptions.warmth : 'Unrated',
        t.perceptions.intensity !== undefined ? t.perceptions.intensity : 'Unrated',
        `"${t.tags.join('; ')}"`,
        `"${(t.review || '').replace(/"/g, '""')}"`,
      ]);

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `olfact-scent-journal-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showNotice('CSV downloaded successfully.');
    } catch (err) {
      console.error('CSV export failed:', err);
      showNotice('Failed to generate CSV.');
    }
  };

  // JSON Full Backup export implementation
  const handleCreateJSONBackup = () => {
    try {
      const backupData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        fragrances,
        tests,
        categories,
      };

      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `olfact-backup-${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showNotice('JSON backup created and downloaded.');
    } catch (err) {
      console.error('JSON backup failed:', err);
      showNotice('Failed to generate JSON backup.');
    }
  };

  // JSON Restore implementation with strict schema validation
  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      let parsed: any;
      try {
        parsed = JSON.parse(text);
      } catch {
        showNotice('Failed: The selected file is not valid JSON. Database unchanged.');
        return;
      }

      // Strict validation of backup schema
      const hasValidFrags =
        Array.isArray(parsed.fragrances) &&
        parsed.fragrances.every((f: any) => typeof f === 'object' && f.id && f.name);

      const hasValidTests =
        Array.isArray(parsed.tests) &&
        parsed.tests.every((t: any) => typeof t === 'object' && t.id && t.fragranceName);

      const hasValidCats =
        Array.isArray(parsed.categories) &&
        parsed.categories.every((c: any) => typeof c === 'object' && c.id && c.name);

      if (!hasValidFrags || !hasValidTests || !hasValidCats) {
        showNotice('Restore rejected: Malformed schema. Existing journal data was NOT modified.');
        return;
      }

      if (onRestoreData) {
        await onRestoreData(parsed);
        showNotice(`Restored ${parsed.tests.length} tests and ${parsed.fragrances.length} fragrances successfully!`);
      }
    } catch (err) {
      console.error('Restore failed:', err);
      showNotice('Failed to process backup file. Existing journal data remains safe.');
    } finally {
      if (restoreInputRef.current) {
        restoreInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-5 pb-24 animate-fade-in">
      {/* Hidden file input for backup restore */}
      <input
        type="file"
        accept=".json"
        ref={restoreInputRef}
        onChange={handleRestoreFile}
        className="hidden"
      />

      {/* Top Header */}
      <header className="pt-2 pb-1">
        <h1 className="font-serif text-2xl font-semibold text-text-primary">
          Compare & Vault
        </h1>
        <p className="text-xs text-text-secondary mt-0.5">
          Side-by-side olfactory matrix and private local archive
        </p>
      </header>

      {/* Segmented Toggle: Compare vs Data & Vault */}
      <div className="bg-bg-surface p-1 rounded-2xl border border-border-subtle flex gap-1 shadow-card">
        <button
          type="button"
          onClick={() => setActiveTab('compare')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'compare'
              ? 'bg-bg-elevated text-accent-soft border border-accent-primary/60 shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Compare (Up to 3)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('vault')}
          className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'vault'
              ? 'bg-bg-elevated text-accent-soft border border-accent-primary/60 shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Journal Data & Export
        </button>
      </div>

      {activeTab === 'compare' ? (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif text-lg font-semibold text-text-primary">
              Side-by-side test matrix
            </h2>
            <p className="text-xs text-text-secondary">
              Compare impressions, dry-down evolution, and perception metrics across multiple wear tests.
            </p>
          </div>

          {/* Slot Headers Row (Up to 3 Slots) */}
          <div className="grid grid-cols-3 gap-2">
            {/* Slot 1 */}
            <div className="p-3 rounded-2xl bg-bg-surface border border-border-subtle flex flex-col justify-between min-h-[110px] relative">
              <div className="flex items-center justify-between">
                <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-accent-soft text-accent-softText uppercase">
                  Slot 1
                </span>
                {slot1 && (
                  <button
                    onClick={() => setSlot1Id('')}
                    className="text-text-muted hover:text-text-primary p-0.5"
                    aria-label="Clear slot 1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {slot1 ? (
                <div className="mt-2 text-left">
                  <h4 className="font-serif text-xs font-semibold text-text-primary truncate">
                    {slot1.fragranceName}
                  </h4>
                  <p className="text-[10px] text-text-secondary truncate">
                    Test #{slot1.testNumber} ({slot1.mode})
                  </p>
                  <p className="text-[10px] text-accent-soft font-medium truncate mt-0.5">
                    {slot1.brand || 'House'}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActivePickerSlot(1)}
                  className="mt-2 text-center text-text-muted hover:text-accent-soft text-[11px] font-medium"
                >
                  + Add item
                </button>
              )}
            </div>

            {/* Slot 2 */}
            <div className="p-3 rounded-2xl bg-bg-surface border border-border-subtle flex flex-col justify-between min-h-[110px] relative">
              <div className="flex items-center justify-between">
                <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-accent-soft text-accent-softText uppercase">
                  Slot 2
                </span>
                {slot2 && (
                  <button
                    onClick={() => setSlot2Id('')}
                    className="text-text-muted hover:text-text-primary p-0.5"
                    aria-label="Clear slot 2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {slot2 ? (
                <div className="mt-2 text-left">
                  <h4 className="font-serif text-xs font-semibold text-text-primary truncate">
                    {slot2.fragranceName}
                  </h4>
                  <p className="text-[10px] text-text-secondary truncate">
                    Test #{slot2.testNumber} ({slot2.mode})
                  </p>
                  <p className="text-[10px] text-accent-soft font-medium truncate mt-0.5">
                    {slot2.brand || 'House'}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActivePickerSlot(2)}
                  className="mt-2 text-center text-text-muted hover:text-accent-soft text-[11px] font-medium"
                >
                  + Add item
                </button>
              )}
            </div>

            {/* Slot 3 */}
            <div className="p-3 rounded-2xl bg-bg-surface border border-border-subtle flex flex-col justify-between min-h-[110px] relative">
              <div className="flex items-center justify-between">
                <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-accent-soft text-accent-softText uppercase">
                  Slot 3
                </span>
                {slot3 && (
                  <button
                    onClick={() => setSlot3Id('')}
                    className="text-text-muted hover:text-text-primary p-0.5"
                    aria-label="Clear slot 3"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {slot3 ? (
                <div className="mt-2 text-left">
                  <h4 className="font-serif text-xs font-semibold text-text-primary truncate">
                    {slot3.fragranceName}
                  </h4>
                  <p className="text-[10px] text-text-secondary truncate">
                    Test #{slot3.testNumber} ({slot3.mode})
                  </p>
                  <p className="text-[10px] text-accent-soft font-medium truncate mt-0.5">
                    {slot3.brand || 'House'}
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActivePickerSlot(3)}
                  className="mt-2 flex flex-col items-center justify-center text-text-muted hover:text-accent-soft text-[11px] font-medium"
                >
                  <Plus className="w-4 h-4 mb-0.5" />
                  <span>+ Add 3rd</span>
                  <span className="text-[9px] text-text-muted/70">Pick test</span>
                </button>
              )}
            </div>
          </div>

          {/* Comparison Matrix Rows */}
          <div className="space-y-2.5">
            {/* Row: Mode & Date */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Mode & Date
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="font-medium text-text-primary block">
                    {slot1?.mode ? (slot1.mode === 'home' ? 'Home' : 'Shop') : '—'}
                  </span>
                  <span className="text-[10px] text-text-secondary">{slot1?.date || ''}</span>
                </div>
                <div>
                  <span className="font-medium text-text-primary block">
                    {slot2?.mode ? (slot2.mode === 'home' ? 'Home' : 'Shop') : '—'}
                  </span>
                  <span className="text-[10px] text-text-secondary">{slot2?.date || ''}</span>
                </div>
                <div>
                  <span className="font-medium text-text-primary block">
                    {slot3?.mode ? (slot3.mode === 'home' ? 'Home' : 'Shop') : '—'}
                  </span>
                  <span className="text-[10px] text-text-secondary">{slot3?.date || ''}</span>
                </div>
              </div>
            </div>

            {/* Row: Personal Rating */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Personal Rating
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  {slot1 ? (
                    slot1.personalRating !== undefined ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-bg-elevated text-text-primary inline-flex items-center gap-1 border border-border-subtle">
                        <Star className="w-3 h-3 fill-accent-soft text-accent-soft" />
                        {slot1.personalRating.toFixed(1)}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-state-unrated text-state-unratedText">
                        Unrated
                      </span>
                    )
                  ) : (
                    '—'
                  )}
                </div>
                <div>
                  {slot2 ? (
                    slot2.personalRating !== undefined ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-bg-elevated text-text-primary inline-flex items-center gap-1 border border-border-subtle">
                        <Star className="w-3 h-3 fill-accent-soft text-accent-soft" />
                        {slot2.personalRating.toFixed(1)}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-state-unrated text-state-unratedText">
                        Unrated
                      </span>
                    )
                  ) : (
                    '—'
                  )}
                </div>
                <div>
                  {slot3 ? (
                    slot3.personalRating !== undefined ? (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-bg-elevated text-text-primary inline-flex items-center gap-1 border border-border-subtle">
                        <Star className="w-3 h-3 fill-accent-soft text-accent-soft" />
                        {slot3.personalRating.toFixed(1)}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-state-unrated text-state-unratedText">
                        Unrated
                      </span>
                    )
                  ) : (
                    '—'
                  )}
                </div>
              </div>
            </div>

            {/* Row: Sweetness */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Sweetness
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  {slot1 ? (
                    slot1.perceptions.sweetness !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot1.perceptions.sweetness}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot1.perceptions.sweetness}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot2 ? (
                    slot2.perceptions.sweetness !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot2.perceptions.sweetness}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot2.perceptions.sweetness}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot3 ? (
                    slot3.perceptions.sweetness !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot3.perceptions.sweetness}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot3.perceptions.sweetness}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
              </div>
            </div>

            {/* Row: Freshness */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Freshness
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  {slot1 ? (
                    slot1.perceptions.freshness !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot1.perceptions.freshness}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot1.perceptions.freshness}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot2 ? (
                    slot2.perceptions.freshness !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot2.perceptions.freshness}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot2.perceptions.freshness}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot3 ? (
                    slot3.perceptions.freshness !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot3.perceptions.freshness}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot3.perceptions.freshness}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
              </div>
            </div>

            {/* Row: Warmth */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Warmth
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  {slot1 ? (
                    slot1.perceptions.warmth !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot1.perceptions.warmth}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot1.perceptions.warmth}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot2 ? (
                    slot2.perceptions.warmth !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot2.perceptions.warmth}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot2.perceptions.warmth}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot3 ? (
                    slot3.perceptions.warmth !== undefined ? (
                      <div>
                        <span className="text-text-primary font-medium">{slot3.perceptions.warmth}%</span>
                        <div className="w-full h-1 bg-border-subtle rounded-full mt-1">
                          <div className="h-full bg-accent-primary rounded-full" style={{ width: `${slot3.perceptions.warmth}%` }} />
                        </div>
                      </div>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
              </div>
            </div>

            {/* Row: Projection / Intensity */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Projection / Intensity
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  {slot1 ? (
                    slot1.perceptions.intensity !== undefined ? (
                      <span className="text-text-primary font-medium">
                        {slot1.perceptions.intensity > 70 ? 'Strong (6ft+)' : 'Moderate'}
                      </span>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot2 ? (
                    slot2.perceptions.intensity !== undefined ? (
                      <span className="text-text-primary font-medium">
                        {slot2.perceptions.intensity > 70 ? 'Strong (6ft+)' : 'Intimate skin'}
                      </span>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
                <div>
                  {slot3 ? (
                    slot3.perceptions.intensity !== undefined ? (
                      <span className="text-text-primary font-medium">
                        {slot3.perceptions.intensity > 70 ? 'Strong (6ft+)' : 'Moderate'}
                      </span>
                    ) : (
                      <span className="text-[10px] text-state-unratedText bg-state-unrated px-2 py-0.5 rounded-full">Unrated</span>
                    )
                  ) : '—'}
                </div>
              </div>
            </div>

            {/* Row: Tags */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Top Impressions
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="flex flex-wrap gap-1">
                  {slot1?.tags.map((t) => (
                    <span key={t} className="px-1.5 py-0.5 rounded bg-bg-elevated text-[10px] text-accent-soft border border-border-subtle">
                      {t}
                    </span>
                  ))}
                  {!slot1 && '—'}
                </div>
                <div className="flex flex-wrap gap-1">
                  {slot2?.tags.map((t) => (
                    <span key={t} className="px-1.5 py-0.5 rounded bg-bg-elevated text-[10px] text-accent-soft border border-border-subtle">
                      {t}
                    </span>
                  ))}
                  {!slot2 && '—'}
                </div>
                <div className="flex flex-wrap gap-1">
                  {slot3?.tags.map((t) => (
                    <span key={t} className="px-1.5 py-0.5 rounded bg-bg-elevated text-[10px] text-accent-soft border border-border-subtle">
                      {t}
                    </span>
                  ))}
                  {!slot3 && '—'}
                </div>
              </div>
            </div>

            {/* Row: Key Impression / Personal Review */}
            <div className="p-3.5 rounded-2xl bg-bg-surface border border-border-subtle space-y-1.5 shadow-card">
              <span className="text-[10px] uppercase font-semibold text-text-muted tracking-wider">
                Key Impression / Review
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="italic text-text-secondary text-[11px] leading-relaxed">
                  {slot1?.review ? `"${slot1.review}"` : '—'}
                </div>
                <div className="italic text-text-secondary text-[11px] leading-relaxed">
                  {slot2?.review ? `"${slot2.review}"` : '—'}
                </div>
                <div className="italic text-text-secondary text-[11px] leading-relaxed">
                  {slot3?.review ? `"${slot3.review}"` : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Data & Export / Vault View */
        <div className="space-y-4">
          {/* Active Vault Card */}
          <div className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-primary animate-pulse" />
                <span className="text-[10px] font-semibold tracking-wider uppercase text-text-muted">
                  Active Vault
                </span>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-bg-elevated text-accent-soft border border-border-subtle">
                IndexedDB Connected
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="font-serif text-xl font-semibold text-text-primary">
                Local Scent Database
              </h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                All your sensory notes, dry-down logs, and ratings remain completely private and stored locally on this device in IndexedDB. No account required, zero telemetry.
              </p>
            </div>

            {/* Stat Pills */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 rounded-xl bg-bg-elevated border border-border-subtle text-center">
                <span className="block text-sm font-semibold text-accent-soft">
                  {tests.length} Evaluations
                </span>
                <span className="text-[10px] text-text-muted">{fragrances.length} Fragrances</span>
              </div>
              <div className="p-2.5 rounded-xl bg-bg-elevated border border-border-subtle text-center">
                <span className="block text-sm font-semibold text-accent-soft">
                  {categories.length} Collections
                </span>
                <span className="text-[10px] text-text-muted">{totalCheckpoints} Checkpoints</span>
              </div>
            </div>

            {/* Database Management Actions */}
            <div className="flex items-center gap-2 pt-2 border-t border-border-subtle">
              {onLoadSampleData && (
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm('Load rich sample fragrance journal data?')) {
                      await onLoadSampleData();
                      showNotice('Sample fragrance journal loaded.');
                    }
                  }}
                  className="flex-1 h-9 rounded-xl bg-bg-elevated hover:bg-[#2C2024] text-accent-soft text-xs font-medium border border-border-subtle flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Load Sample Data</span>
                </button>
              )}
              {onClearAllData && (
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm('Clear all evaluations, fragrances, and custom categories to start fresh?')) {
                      await onClearAllData();
                      showNotice('Journal database reset to blank canvas.');
                    }
                  }}
                  className="px-3 h-9 rounded-xl bg-bg-elevated hover:bg-[#2A1215] text-text-muted hover:text-state-danger text-xs font-medium border border-border-subtle flex items-center justify-center gap-1.5 transition-colors"
                  title="Clear all data"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              )}
            </div>
          </div>

          {exportNotice && (
            <div className="p-3 rounded-xl bg-accent-primary/20 border border-accent-primary text-xs text-accent-soft flex items-center gap-2 animate-fade-in">
              <ShieldCheck className="w-4 h-4 text-accent-soft shrink-0" />
              <span>{exportNotice}</span>
            </div>
          )}

          {/* Formatted Scent Journal (PDF) */}
          <div className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-accent-soft" />
                <h3 className="text-sm font-semibold text-text-primary">
                  Formatted Scent Journal (Print / PDF)
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-bg-elevated text-text-secondary border border-border-subtle">
                Print-ready
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Curated printable archive of your reviews, slider visualizer, and timestamps with editorial typography.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setExportTarget('pdf');
                  setIsSelectorOpen(true);
                }}
                className="h-11 rounded-xl bg-accent-primary hover:bg-accent-primaryHover text-text-primary text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_0_12px_rgba(112,2,15,0.4)] transition-all active:scale-[0.99]"
              >
                <span>Generate PDF</span>
                <Download className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setExportTarget('print');
                  setIsSelectorOpen(true);
                }}
                className="h-11 rounded-xl bg-bg-elevated hover:bg-[#2C2024] text-text-primary text-xs font-medium flex items-center justify-center gap-1.5 border border-border-subtle transition-colors"
              >
                <span>Print View</span>
                <FileText className="w-3.5 h-3.5 text-accent-soft" />
              </button>
            </div>
          </div>

          {/* Raw Tabular Data (CSV) */}
          <div className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-accent-soft" />
                <h3 className="text-sm font-semibold text-text-primary">
                  Raw Tabular Data (CSV)
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-bg-elevated text-text-secondary border border-border-subtle">
                Spreadsheet
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Standard comma-separated sheet compatible with Excel, Numbers, and Google Sheets. Includes ratings, perception scores (0-100), and timestamps.
            </p>
            <button
              type="button"
              onClick={handleDownloadCSV}
              className="w-full h-11 rounded-xl bg-bg-elevated hover:bg-[#2C2024] text-text-primary text-xs font-medium flex items-center justify-center gap-2 border border-border-subtle transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-accent-soft" />
              <span>Download CSV</span>
            </button>
          </div>

          {/* Complete JSON Archive (Backup / Restore) */}
          <div className="p-4 rounded-2xl bg-bg-surface border border-border-subtle space-y-3 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-accent-soft" />
                <h3 className="text-sm font-semibold text-text-primary">
                  Complete JSON Archive
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-bg-elevated text-text-secondary border border-border-subtle">
                Full State
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Preserves high-res bottle photos, custom categories, tags, test checkpoints, and unrated flags.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCreateJSONBackup}
                className="h-10 rounded-xl bg-bg-elevated hover:bg-[#2C2024] text-text-primary text-xs font-medium border border-border-subtle transition-colors flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-accent-soft" />
                <span>Backup (.json)</span>
              </button>
              <button
                type="button"
                onClick={() => restoreInputRef.current?.click()}
                className="h-10 rounded-xl bg-bg-elevated hover:bg-[#2C2024] text-text-primary text-xs font-medium border border-border-subtle transition-colors flex items-center justify-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5 text-accent-soft" />
                <span>Restore (.json)</span>
              </button>
            </div>
          </div>

          {/* Privacy Footnote */}
          <div className="p-3.5 rounded-2xl bg-bg-surface/50 border border-border-subtle/60 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-accent-soft shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <span className="font-semibold text-text-primary block font-serif">
                Offline & Private by Design
              </span>
              <p className="text-text-muted leading-relaxed">
                Your olfactory memory belongs strictly to you. Olfact never connects to external servers, cloud listeners, or ad trackers.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Test Picker Bottom Sheet for Comparison Slots */}
      {activePickerSlot !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-bg-surface border-t border-border-subtle rounded-t-3xl p-5 shadow-elevated space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-text-primary">
                Select Test for Slot {activePickerSlot}
              </h3>
              <button
                onClick={() => setActivePickerSlot(null)}
                className="p-1 text-text-secondary hover:text-text-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {tests.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleSelectSlotTest(t.id)}
                  className="p-3 rounded-xl bg-bg-elevated border border-border-subtle hover:border-accent-primary cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-serif text-sm font-semibold text-text-primary">
                      {t.fragranceName}
                    </h4>
                    <span className="text-[11px] text-text-secondary">
                      {t.date} · {t.mode} · Test #{t.testNumber}
                    </span>
                  </div>
                  <span className="text-xs text-accent-soft font-medium">
                    {t.personalRating !== undefined ? `★ ${t.personalRating.toFixed(1)}` : 'Unrated'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Fragrance Selector Sheet (PDF / Print) ── */}
      {isSelectorOpen && (
        <FragranceSelectorSheet
          fragrances={fragrances}
          tests={tests}
          isOpen={isSelectorOpen}
          title={exportTarget === 'pdf' ? 'Export PDF Report' : 'Print Report'}
          confirmLabel={exportTarget === 'pdf' ? 'Generate PDF' : 'Open Print View'}
          onConfirm={handleSelectorConfirm}
          onClose={() => {
            setIsSelectorOpen(false);
            setExportTarget(null);
          }}
        />
      )}

      {/* ── Hidden Print-only Journal Portal (mounted directly under document.body) ── */}
      {printSelection &&
        createPortal(
          <div className="print-only">
            <PrintJournal
              tests={printSelection.tests}
              mode={printSelection.mode}
              fragrance={printSelection.fragrance}
            />
          </div>,
          document.body
        )}
    </div>
  );
};
