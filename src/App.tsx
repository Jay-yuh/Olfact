import { useState, useEffect, useCallback } from 'react';
import type { ScreenTab, EvaluationTest, Fragrance, ScentCategory } from './types';
import {
  getAllFragrances,
  getAllTests,
  getAllCategories,
  getAllCustomTags,
  getActiveDraft,
  saveTest,
  deleteTest,
  saveDraft,
  deleteDraft,
  deleteFragrance,
  saveCategory,
  renameCategory,
  deleteCategory,
  updateCategoryFragrances,
  saveCustomTag,
  saveFragrance,
  clearAllData,
  loadSampleData,
} from './db/indexedDB';
import { HomeScreen } from './screens/HomeScreen';
import { EvaluationScreen } from './screens/EvaluationScreen';
import { FragranceCategoriesScreen } from './screens/FragranceCategoriesScreen';
import { CompareDataScreen } from './screens/CompareDataScreen';
import { BottomNav } from './components/BottomNav';

export function App() {
  const [activeTab, setActiveTab] = useState<ScreenTab>('journal');
  const [tests, setTests] = useState<EvaluationTest[]>([]);
  const [fragrances, setFragrances] = useState<Fragrance[]>([]);
  const [categories, setCategories] = useState<ScentCategory[]>([]);
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [draft, setDraft] = useState<EvaluationTest | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Detail view state
  const [selectedFragranceId, setSelectedFragranceId] = useState<string>('');

  // Currently editing test (for Evaluation screen)
  const [currentEditingTest, setCurrentEditingTest] = useState<EvaluationTest | null>(null);

  // Refresh all state from IndexedDB
  const refreshDatabaseState = useCallback(async () => {
    try {
      const [allFrags, allTests, allCats, allTags, activeDraftRecord] = await Promise.all([
        getAllFragrances(),
        getAllTests(),
        getAllCategories(),
        getAllCustomTags(),
        getActiveDraft(),
      ]);

      setFragrances(allFrags);
      setTests(allTests);
      setCategories(allCats);
      setCustomTags(allTags);
      setDraft(activeDraftRecord);

      if (allFrags.length > 0) {
        setSelectedFragranceId((prev) => prev || allFrags[0].id);
      }
    } catch (err) {
      console.error('Error synchronizing with IndexedDB:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    void refreshDatabaseState();
  }, [refreshDatabaseState]);

  // Navigation handlers
  const handleStartNewTest = (initialName?: string) => {
    if (initialName) {
      const match = fragrances.find(
        (f) => f.name.toLowerCase() === initialName.toLowerCase()
      );
      setCurrentEditingTest({
        id: `test-${Date.now()}`,
        fragranceId: match ? match.id : `frag-${Date.now()}`,
        fragranceName: initialName,
        brand: match?.brand,
        concentration: match?.concentration,
        mode: 'shop',
        testNumber: match ? match.testIds.length + 1 : 1,
        date: 'Today',
        timeString: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        tags: [],
        perceptions: {},
        isDraft: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } else {
      setCurrentEditingTest(null);
    }
    setActiveTab('evaluate');
  };

  const handleEditTest = (testToEdit: EvaluationTest) => {
    setCurrentEditingTest(testToEdit);
    setActiveTab('evaluate');
  };

  const handleResumeDraft = () => {
    if (draft) {
      setCurrentEditingTest(draft);
      setActiveTab('evaluate');
    }
  };

  const handleSelectTest = (test: EvaluationTest) => {
    const match = fragrances.find(
      (f) =>
        f.id === test.fragranceId ||
        f.name.toLowerCase() === test.fragranceName.toLowerCase()
    );
    if (match) {
      setSelectedFragranceId(match.id);
    }
    setActiveTab('fragrances');
  };

  // Evaluation Screen handlers
  const handleSaveEvaluation = async (savedTest: EvaluationTest) => {
    try {
      // 1. Save test to IndexedDB
      await saveTest(savedTest);

      // 2. Clear draft if active
      if (draft && draft.id === savedTest.id) {
        await deleteDraft(savedTest.id);
      }

      // 3. Refresh from IndexedDB
      await refreshDatabaseState();

      setCurrentEditingTest(null);
      setActiveTab('journal');
    } catch (err) {
      console.error('Failed to save evaluation:', err);
    }
  };

  const handleSaveDraft = async (draftTest: EvaluationTest) => {
    try {
      await saveDraft(draftTest);
      setDraft(draftTest);
      setCurrentEditingTest(null);
      setActiveTab('journal');
    } catch (err) {
      console.error('Failed to save draft:', err);
    }
  };

  const handleAutoSaveDraft = async (draftTest: EvaluationTest) => {
    try {
      await saveDraft(draftTest);
      setDraft(draftTest);
    } catch (err) {
      console.error('Auto-save draft failed:', err);
    }
  };

  const handleDiscard = async () => {
    try {
      if (currentEditingTest?.id) {
        await deleteDraft(currentEditingTest.id);
      }
      await deleteDraft();
      setDraft(null);
      setCurrentEditingTest(null);
      setActiveTab('journal');
    } catch (err) {
      console.error('Discard failed:', err);
      setCurrentEditingTest(null);
      setActiveTab('journal');
    }
  };

  const handleDeleteTest = async (testId: string) => {
    try {
      await deleteTest(testId);
      await refreshDatabaseState();
      // If we were editing this test, exit evaluation
      if (currentEditingTest?.id === testId) {
        setCurrentEditingTest(null);
        setActiveTab('journal');
      }
    } catch (err) {
      console.error('Failed to delete test:', err);
    }
  };

  const handleDeleteFragrance = async (fragranceId: string) => {
    try {
      await deleteFragrance(fragranceId);
      const remaining = fragrances.filter((f) => f.id !== fragranceId);
      if (remaining.length > 0) {
        setSelectedFragranceId(remaining[0].id);
      } else {
        setSelectedFragranceId('');
      }
      await refreshDatabaseState();
    } catch (err) {
      console.error('Failed to delete fragrance:', err);
    }
  };

  // Category handlers
  const handleCreateCategory = async (name: string, description?: string) => {
    try {
      const newCat: ScentCategory = {
        id: `cat-${Date.now()}`,
        name,
        description,
        fragranceIds: [],
        createdAt: new Date().toISOString(),
      };
      await saveCategory(newCat);
      await refreshDatabaseState();
    } catch (err) {
      console.error('Failed to create category:', err);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    try {
      await deleteCategory(categoryId);
      await refreshDatabaseState();
    } catch (err) {
      console.error('Failed to delete category:', err);
    }
  };

  const handleRenameCategory = async (categoryId: string, newName: string, newDesc?: string) => {
    try {
      await renameCategory(categoryId, newName, newDesc);
      await refreshDatabaseState();
    } catch (err) {
      console.error('Failed to rename category:', err);
    }
  };

  const handleLoadSampleData = async () => {
    try {
      await loadSampleData();
      await refreshDatabaseState();
    } catch (err) {
      console.error('Failed to load sample data:', err);
    }
  };

  const handleClearAllData = async () => {
    try {
      await clearAllData();
      setSelectedFragranceId('');
      await refreshDatabaseState();
    } catch (err) {
      console.error('Failed to clear all data:', err);
    }
  };

  const handleToggleCategoryFragrance = async (categoryId: string, fragranceId: string) => {
    try {
      const targetCategory = categories.find((c) => c.id === categoryId);
      if (!targetCategory) return;

      const hasFrag = targetCategory.fragranceIds.includes(fragranceId);
      const updatedFragranceIds = hasFrag
        ? targetCategory.fragranceIds.filter((id) => id !== fragranceId)
        : [...targetCategory.fragranceIds, fragranceId];

      await updateCategoryFragrances(categoryId, updatedFragranceIds);
      await refreshDatabaseState();
    } catch (err) {
      console.error('Failed to toggle category fragrance:', err);
    }
  };

  // Custom Tags handler
  const handleAddCustomTag = async (tag: string) => {
    try {
      await saveCustomTag(tag);
      setCustomTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    } catch (err) {
      console.error('Failed to persist custom tag:', err);
    }
  };

  // Backup restore handler
  const handleRestoreData = async (data: {
    fragrances: Fragrance[];
    tests: EvaluationTest[];
    categories: ScentCategory[];
  }) => {
    try {
      for (const f of data.fragrances) {
        await saveFragrance(f);
      }
      for (const t of data.tests) {
        await saveTest(t);
      }
      for (const c of data.categories) {
        await saveCategory(c);
      }
      await refreshDatabaseState();
    } catch (err) {
      console.error('Restore data failed:', err);
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary selection:bg-accent-primary selection:text-text-primary font-sans antialiased">
      {/* 390px Baseline Mobile App Shell Container */}
      <div className="w-full max-w-[430px] mx-auto min-h-screen relative flex flex-col px-4 bg-bg-primary shadow-[0_0_50px_rgba(0,0,0,0.8)] border-x border-border-subtle/40 safe-top">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3 py-32 text-center">
            <div className="w-10 h-10 border-2 border-accent-soft/30 border-t-accent-primary rounded-full animate-spin" />
            <p className="font-serif text-sm text-accent-soft tracking-wider">
              Opening Local Vault...
            </p>
          </div>
        ) : (
          <main className="flex-1 w-full">
            {activeTab === 'journal' && (
              <HomeScreen
                tests={tests}
                draft={draft}
                fragrances={fragrances}
                onStartNewTest={handleStartNewTest}
                onResumeDraft={handleResumeDraft}
                onSelectTest={handleSelectTest}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'evaluate' && (
              <EvaluationScreen
                existingTest={currentEditingTest}
                existingFragrances={fragrances}
                customTags={customTags}
                onAddCustomTag={handleAddCustomTag}
                onSave={handleSaveEvaluation}
                onSaveDraft={handleSaveDraft}
                onAutoSaveDraft={handleAutoSaveDraft}
                onDiscard={handleDiscard}
                onCancel={() => setActiveTab('journal')}
                onDeleteTest={handleDeleteTest}
              />
            )}

            {activeTab === 'fragrances' && (
              <FragranceCategoriesScreen
                fragrances={fragrances}
                categories={categories}
                tests={tests}
                selectedFragranceId={selectedFragranceId}
                onTestAgain={handleStartNewTest}
                onSelectFragrance={setSelectedFragranceId}
                onEditTest={handleEditTest}
                onDeleteTest={handleDeleteTest}
                onDeleteFragrance={handleDeleteFragrance}
                onCreateCategory={handleCreateCategory}
                onRenameCategory={handleRenameCategory}
                onDeleteCategory={handleDeleteCategory}
                onToggleCategoryFragrance={handleToggleCategoryFragrance}
              />
            )}

            {activeTab === 'compare_data' && (
              <CompareDataScreen
                tests={tests}
                fragrances={fragrances}
                categories={categories}
                onRestoreData={handleRestoreData}
                onLoadSampleData={handleLoadSampleData}
                onClearAllData={handleClearAllData}
              />
            )}
          </main>
        )}

        {/* Global Bottom Navigation (Visible on non-evaluate screens) */}
        {!isLoading && activeTab !== 'evaluate' && (
          <BottomNav currentTab={activeTab} onSelectTab={setActiveTab} />
        )}
      </div>
    </div>
  );
}

export default App;
