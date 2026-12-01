import type { Fragrance, EvaluationTest, ScentCategory, CustomTag } from '../types';
import { INITIAL_CATEGORIES, INITIAL_FRAGRANCES, INITIAL_TESTS, INITIAL_DRAFT } from './mockData';

const DB_NAME = 'olfact_scent_journal_db';
const DB_VERSION = 1;

export const STORES = {
  FRAGRANCES: 'fragrances',
  TESTS: 'tests',
  CATEGORIES: 'categories',
  CUSTOM_TAGS: 'customTags',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

/**
 * Initializes and opens the IndexedDB instance with schema versioning.
 * Creates object stores and indexes for fragrances, tests, categories, and customTags.
 */
export function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported on this device/environment.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // 1. Fragrances store
      if (!db.objectStoreNames.contains(STORES.FRAGRANCES)) {
        const fragStore = db.createObjectStore(STORES.FRAGRANCES, { keyPath: 'id' });
        fragStore.createIndex('name', 'name', { unique: false });
        fragStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // 2. Tests store (both finished wear tests and drafts)
      if (!db.objectStoreNames.contains(STORES.TESTS)) {
        const testStore = db.createObjectStore(STORES.TESTS, { keyPath: 'id' });
        testStore.createIndex('fragranceId', 'fragranceId', { unique: false });
        testStore.createIndex('isDraft', 'isDraft', { unique: false });
        testStore.createIndex('createdAt', 'createdAt', { unique: false });
        testStore.createIndex('fragranceName', 'fragranceName', { unique: false });
      }

      // 3. Categories store
      if (!db.objectStoreNames.contains(STORES.CATEGORIES)) {
        const catStore = db.createObjectStore(STORES.CATEGORIES, { keyPath: 'id' });
        catStore.createIndex('name', 'name', { unique: false });
      }

      // 4. Custom Tags store
      if (!db.objectStoreNames.contains(STORES.CUSTOM_TAGS)) {
        const tagStore = db.createObjectStore(STORES.CUSTOM_TAGS, { keyPath: 'name' });
        tagStore.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };

    request.onsuccess = async (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Handle connection error/closing
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };

      // Seed initial sample data if completely empty
      try {
        await seedIfEmpty(db);
      } catch (err) {
        console.warn('Initial seeding skipped or failed:', err);
      }

      resolve(db);
    };

    request.onerror = (event) => {
      dbPromise = null;
      const error = (event.target as IDBOpenDBRequest).error;
      console.error('Failed to open IndexedDB:', error);
      reject(error || new Error('Unknown IndexedDB open error'));
    };
  });

  return dbPromise;
}

/**
 * Seeds the database on very first launch with rich initial records.
 */
async function seedIfEmpty(db: IDBDatabase): Promise<void> {
  const transaction = db.transaction([STORES.FRAGRANCES, STORES.TESTS, STORES.CATEGORIES, STORES.CUSTOM_TAGS], 'readwrite');
  const fragStore = transaction.objectStore(STORES.FRAGRANCES);

  const countReq = fragStore.count();

  return new Promise((resolve) => {
    countReq.onsuccess = () => {
      if (countReq.result === 0) {
        // Seed fragrances
        for (const f of INITIAL_FRAGRANCES) {
          fragStore.put({ ...f, createdAt: new Date().toISOString() });
        }

        // Seed tests + draft
        const testStore = transaction.objectStore(STORES.TESTS);
        for (const t of INITIAL_TESTS) {
          testStore.put(t);
        }
        testStore.put(INITIAL_DRAFT);

        // Seed categories
        const catStore = transaction.objectStore(STORES.CATEGORIES);
        for (const c of INITIAL_CATEGORIES) {
          catStore.put({ ...c, createdAt: new Date().toISOString() });
        }

        // Seed initial custom tags
        const tagStore = transaction.objectStore(STORES.CUSTOM_TAGS);
        const defaultTags = ['Woody', 'Fresh', 'Floral', 'Comforting', 'Daily Wear', 'Date Night', 'Creamy', 'Spicy', 'Amber', 'Citrus', 'Green', 'Smoky'];
        for (const name of defaultTags) {
          tagStore.put({ name, createdAt: new Date().toISOString() });
        }
      }
      resolve();
    };

    countReq.onerror = () => resolve();
  });
}

// ==========================================
// Safe Helper Wrapper for Transactions
// ==========================================
async function performTransaction<T>(
  storeNames: string | string[],
  mode: IDBTransactionMode,
  operation: (stores: IDBObjectStore | IDBObjectStore[]) => Promise<T> | T
): Promise<T> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeNames, mode);
      const stores = Array.isArray(storeNames)
        ? storeNames.map((s) => tx.objectStore(s))
        : tx.objectStore(storeNames);

      let result: T;

      Promise.resolve(operation(stores))
        .then((res) => {
          result = res;
        })
        .catch((err) => {
          try { tx.abort(); } catch {}
          reject(err);
        });

      tx.oncomplete = () => {
        resolve(result);
      };

      tx.onerror = (e) => {
        const error = (e.target as IDBTransaction).error;
        console.error('IndexedDB transaction error:', error);
        reject(error || new Error('Transaction failed'));
      };

      tx.onabort = () => {
        reject(new Error('IndexedDB transaction aborted (possibly quota exceeded)'));
      };
    } catch (err) {
      console.error('Failed to start IndexedDB transaction:', err);
      reject(err);
    }
  });
}

// ==========================================
// Fragrances Data Access
// ==========================================
export async function getAllFragrances(): Promise<Fragrance[]> {
  try {
    return await performTransaction(STORES.FRAGRANCES, 'readonly', (store) => {
      const s = store as IDBObjectStore;
      return new Promise<Fragrance[]>((resolve, reject) => {
        const req = s.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    });
  } catch (err) {
    console.error('getAllFragrances failed:', err);
    return [];
  }
}

export async function getFragrance(id: string): Promise<Fragrance | null> {
  try {
    return await performTransaction(STORES.FRAGRANCES, 'readonly', (store) => {
      const s = store as IDBObjectStore;
      return new Promise<Fragrance | null>((resolve, reject) => {
        const req = s.get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    });
  } catch (err) {
    console.error(`getFragrance(${id}) failed:`, err);
    return null;
  }
}

export async function saveFragrance(fragrance: Fragrance): Promise<void> {
  try {
    await performTransaction(STORES.FRAGRANCES, 'readwrite', (store) => {
      const s = store as IDBObjectStore;
      s.put({ ...fragrance, createdAt: fragrance.createdAt || new Date().toISOString() });
    });
  } catch (err) {
    console.error('saveFragrance failed:', err);
    throw err;
  }
}

/**
 * Deletes a fragrance, deletes its linked wear tests, and unlinks it from categories cleanly.
 */
export async function deleteFragrance(fragranceId: string): Promise<void> {
  try {
    await performTransaction(
      [STORES.FRAGRANCES, STORES.TESTS, STORES.CATEGORIES],
      'readwrite',
      async (stores) => {
        const [fragStore, testStore, catStore] = stores as IDBObjectStore[];

        // 1. Delete fragrance record
        fragStore.delete(fragranceId);

        // 2. Delete all linked tests
        const testIndex = testStore.index('fragranceId');
        const testReq = testIndex.getAllKeys(fragranceId);
        testReq.onsuccess = () => {
          const testKeys = testReq.result || [];
          for (const key of testKeys) {
            testStore.delete(key);
          }
        };

        // 3. Unlink from any categories without deleting the category
        const catReq = catStore.getAll();
        catReq.onsuccess = () => {
          const categories: ScentCategory[] = catReq.result || [];
          for (const cat of categories) {
            if (cat.fragranceIds.includes(fragranceId)) {
              cat.fragranceIds = cat.fragranceIds.filter((id) => id !== fragranceId);
              catStore.put(cat);
            }
          }
        };
      }
    );
  } catch (err) {
    console.error(`deleteFragrance(${fragranceId}) failed:`, err);
    throw err;
  }
}

// ==========================================
// Tests & Drafts Data Access
// ==========================================
export async function getAllTests(): Promise<EvaluationTest[]> {
  try {
    return await performTransaction(STORES.TESTS, 'readonly', (store) => {
      const s = store as IDBObjectStore;
      return new Promise<EvaluationTest[]>((resolve, reject) => {
        const req = s.getAll();
        req.onsuccess = () => {
          // Filter out drafts from standard tests list and sort descending by creation date
          const all: EvaluationTest[] = req.result || [];
          const nonDrafts = all.filter((t) => !t.isDraft);
          nonDrafts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          resolve(nonDrafts);
        };
        req.onerror = () => reject(req.error);
      });
    });
  } catch (err) {
    console.error('getAllTests failed:', err);
    return [];
  }
}

export async function getTestsForFragrance(fragranceId: string, fragranceName?: string): Promise<EvaluationTest[]> {
  try {
    const all = await getAllTests();
    return all.filter(
      (t) =>
        t.fragranceId === fragranceId ||
        (fragranceName && t.fragranceName.toLowerCase() === fragranceName.toLowerCase())
    );
  } catch (err) {
    console.error('getTestsForFragrance failed:', err);
    return [];
  }
}

/**
 * Saves or updates a test record. Also keeps the parent fragrance's testIds and latestImpression in sync.
 */
export async function saveTest(test: EvaluationTest): Promise<void> {
  try {
    await performTransaction([STORES.TESTS, STORES.FRAGRANCES], 'readwrite', async (stores) => {
      const [testStore, fragStore] = stores as IDBObjectStore[];

      // 1. Put test
      testStore.put(test);

      // If it's not a draft, update the parent fragrance
      if (!test.isDraft) {
        const fragReq = fragStore.get(test.fragranceId);
        fragReq.onsuccess = () => {
          let fragrance: Fragrance = fragReq.result;
          if (fragrance) {
            if (!fragrance.testIds.includes(test.id)) {
              fragrance.testIds.push(test.id);
            }
            if (test.review) {
              fragrance.latestImpression = test.review;
            }
            if (test.photoUrl && !fragrance.photoUrl) {
              fragrance.photoUrl = test.photoUrl;
            }
            fragStore.put(fragrance);
          } else {
            // Create parent fragrance if not yet created
            const newFrag: Fragrance = {
              id: test.fragranceId,
              name: test.fragranceName,
              brand: test.brand,
              concentration: test.concentration,
              photoUrl: test.photoUrl,
              categoryIds: [],
              testIds: [test.id],
              latestImpression: test.review,
              createdAt: new Date().toISOString(),
            };
            fragStore.put(newFrag);
          }
        };
      }
    });
  } catch (err) {
    console.error('saveTest failed:', err);
    throw err;
  }
}

/**
 * Deletes a single wear test and unlinks its testId from its parent fragrance.
 */
export async function deleteTest(testId: string): Promise<void> {
  try {
    await performTransaction([STORES.TESTS, STORES.FRAGRANCES], 'readwrite', async (stores) => {
      const [testStore, fragStore] = stores as IDBObjectStore[];

      const testReq = testStore.get(testId);
      testReq.onsuccess = () => {
        const test: EvaluationTest = testReq.result;
        if (test) {
          testStore.delete(testId);

          // Remove testId from fragrance testIds list
          const fragReq = fragStore.get(test.fragranceId);
          fragReq.onsuccess = () => {
            const frag: Fragrance = fragReq.result;
            if (frag) {
              frag.testIds = frag.testIds.filter((id) => id !== testId);
              fragStore.put(frag);
            }
          };
        }
      };
    });
  } catch (err) {
    console.error(`deleteTest(${testId}) failed:`, err);
    throw err;
  }
}

// ==========================================
// Draft Auto-Save & Resume
// ==========================================
export async function getActiveDraft(): Promise<EvaluationTest | null> {
  try {
    return await performTransaction(STORES.TESTS, 'readonly', (store) => {
      const s = store as IDBObjectStore;
      return new Promise<EvaluationTest | null>((resolve, reject) => {
        const req = s.getAll();
        req.onsuccess = () => {
          const all: EvaluationTest[] = req.result || [];
          const drafts = all.filter((t) => t.isDraft);
          if (drafts.length === 0) {
            resolve(null);
          } else {
            // Sort by most recently updated draft
            drafts.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            resolve(drafts[0]);
          }
        };
        req.onerror = () => reject(req.error);
      });
    });
  } catch (err) {
    console.error('getActiveDraft failed:', err);
    return null;
  }
}

export async function saveDraft(draft: EvaluationTest): Promise<void> {
  try {
    const draftRecord: EvaluationTest = {
      ...draft,
      isDraft: true,
      updatedAt: new Date().toISOString(),
    };
    await performTransaction(STORES.TESTS, 'readwrite', (store) => {
      const s = store as IDBObjectStore;
      s.put(draftRecord);
    });
  } catch (err) {
    console.error('saveDraft failed:', err);
    // Don't throw for auto-save to prevent disruptive UI toasts
  }
}

export async function deleteDraft(draftId?: string): Promise<void> {
  try {
    await performTransaction(STORES.TESTS, 'readwrite', (store) => {
      const s = store as IDBObjectStore;
      if (draftId) {
        s.delete(draftId);
      } else {
        // Delete all drafts if no id specified
        const req = s.getAll();
        req.onsuccess = () => {
          const all: EvaluationTest[] = req.result || [];
          for (const item of all) {
            if (item.isDraft) {
              s.delete(item.id);
            }
          }
        };
      }
    });
  } catch (err) {
    console.error('deleteDraft failed:', err);
  }
}

// ==========================================
// Categories Data Access
// ==========================================
export async function getAllCategories(): Promise<ScentCategory[]> {
  try {
    return await performTransaction(STORES.CATEGORIES, 'readonly', (store) => {
      const s = store as IDBObjectStore;
      return new Promise<ScentCategory[]>((resolve, reject) => {
        const req = s.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
    });
  } catch (err) {
    console.error('getAllCategories failed:', err);
    return [];
  }
}

export async function saveCategory(category: ScentCategory): Promise<void> {
  try {
    await performTransaction(STORES.CATEGORIES, 'readwrite', (store) => {
      const s = store as IDBObjectStore;
      s.put({ ...category, createdAt: category.createdAt || new Date().toISOString() });
    });
  } catch (err) {
    console.error('saveCategory failed:', err);
    throw err;
  }
}

/**
 * Renames a category and optionally updates its description.
 */
export async function renameCategory(categoryId: string, newName: string, newDesc?: string): Promise<void> {
  const trimmed = newName.trim();
  if (!trimmed) return;
  try {
    await performTransaction(STORES.CATEGORIES, 'readwrite', (store) => {
      const s = store as IDBObjectStore;
      const req = s.get(categoryId);
      req.onsuccess = () => {
        const cat: ScentCategory = req.result;
        if (cat) {
          cat.name = trimmed;
          if (newDesc !== undefined) cat.description = newDesc.trim() || undefined;
          s.put(cat);
        }
      };
    });
  } catch (err) {
    console.error(`renameCategory(${categoryId}) failed:`, err);
    throw err;
  }
}

/**
 * Deletes a category and unlinks it from all fragrances. Never deletes fragrances or wear tests!
 */
export async function deleteCategory(categoryId: string): Promise<void> {
  try {
    await performTransaction([STORES.CATEGORIES, STORES.FRAGRANCES], 'readwrite', async (stores) => {
      const [catStore, fragStore] = stores as IDBObjectStore[];

      catStore.delete(categoryId);

      const fragReq = fragStore.getAll();
      fragReq.onsuccess = () => {
        const frags: Fragrance[] = fragReq.result || [];
        for (const f of frags) {
          if (f.categoryIds.includes(categoryId)) {
            f.categoryIds = f.categoryIds.filter((id) => id !== categoryId);
            fragStore.put(f);
          }
        }
      };
    });
  } catch (err) {
    console.error(`deleteCategory(${categoryId}) failed:`, err);
    throw err;
  }
}

/**
 * Updates many-to-many membership for a category and fragrances.
 * Removing a fragrance from a category unlinks it and never deletes the fragrance.
 */
export async function updateCategoryFragrances(categoryId: string, fragranceIds: string[]): Promise<void> {
  try {
    await performTransaction([STORES.CATEGORIES, STORES.FRAGRANCES], 'readwrite', async (stores) => {
      const [catStore, fragStore] = stores as IDBObjectStore[];

      // 1. Update the category's fragranceIds list
      const catReq = catStore.get(categoryId);
      catReq.onsuccess = () => {
        const cat: ScentCategory = catReq.result;
        if (cat) {
          cat.fragranceIds = fragranceIds;
          catStore.put(cat);
        }
      };

      // 2. Synchronize each fragrance's categoryIds list
      const fragReq = fragStore.getAll();
      fragReq.onsuccess = () => {
        const frags: Fragrance[] = fragReq.result || [];
        for (const f of frags) {
          const shouldHave = fragranceIds.includes(f.id);
          const has = f.categoryIds.includes(categoryId);

          if (shouldHave && !has) {
            f.categoryIds.push(categoryId);
            fragStore.put(f);
          } else if (!shouldHave && has) {
            f.categoryIds = f.categoryIds.filter((id) => id !== categoryId);
            fragStore.put(f);
          }
        }
      };
    });
  } catch (err) {
    console.error('updateCategoryFragrances failed:', err);
    throw err;
  }
}

// ==========================================
// Custom Tags Data Access
// ==========================================
export async function getAllCustomTags(): Promise<string[]> {
  try {
    return await performTransaction(STORES.CUSTOM_TAGS, 'readonly', (store) => {
      const s = store as IDBObjectStore;
      return new Promise<string[]>((resolve, reject) => {
        const req = s.getAll();
        req.onsuccess = () => {
          const tags: CustomTag[] = req.result || [];
          resolve(tags.map((t) => t.name));
        };
        req.onerror = () => reject(req.error);
      });
    });
  } catch (err) {
    console.error('getAllCustomTags failed:', err);
    return [];
  }
}

export async function saveCustomTag(name: string): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) return;

  try {
    await performTransaction(STORES.CUSTOM_TAGS, 'readwrite', (store) => {
      const s = store as IDBObjectStore;
      s.put({ name: trimmed, createdAt: new Date().toISOString() });
    });
  } catch (err) {
    console.error(`saveCustomTag(${trimmed}) failed:`, err);
  }
}

export async function deleteCustomTag(name: string): Promise<void> {
  try {
    await performTransaction(STORES.CUSTOM_TAGS, 'readwrite', (store) => {
      const s = store as IDBObjectStore;
      s.delete(name);
    });
  } catch (err) {
    console.error(`deleteCustomTag(${name}) failed:`, err);
  }
}

// ==========================================
// Database Maintenance & Sample Data Controls
// ==========================================
export async function clearAllData(): Promise<void> {
  try {
    await performTransaction(
      [STORES.FRAGRANCES, STORES.TESTS, STORES.CATEGORIES, STORES.CUSTOM_TAGS],
      'readwrite',
      (stores) => {
        const [fragStore, testStore, catStore, tagStore] = stores as IDBObjectStore[];
        fragStore.clear();
        testStore.clear();
        catStore.clear();
        tagStore.clear();
      }
    );
  } catch (err) {
    console.error('clearAllData failed:', err);
    throw err;
  }
}

export async function loadSampleData(): Promise<void> {
  try {
    await clearAllData();
    const db = await getDB();
    await seedIfEmpty(db);
  } catch (err) {
    console.error('loadSampleData failed:', err);
    throw err;
  }
}
