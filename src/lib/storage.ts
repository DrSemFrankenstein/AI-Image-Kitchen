import type { ImageItem } from '../types';

const DB_NAME = 'simon-kitchen-creations';
const RESULTS_KEY = 'ik-results';

function openDb(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('creations', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}

export async function saveCreation(src: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((ok, no) => {
    const tx = db.transaction('creations', 'readwrite');
    tx.objectStore('creations').put({ id: `${Date.now()}-${Math.random()}`, src });
    tx.oncomplete = () => ok();
    tx.onerror = () => no(tx.error);
  });
  db.close();
}

export async function loadCreations(): Promise<string[]> {
  try {
    const db = await openDb();
    const rows = await new Promise<Array<{ src: string }>>((ok, no) => {
      const r = db.transaction('creations').objectStore('creations').getAll();
      r.onsuccess = () => ok(r.result as Array<{ src: string }>);
      r.onerror = () => no(r.error);
    });
    db.close();
    return rows.reverse().map((r) => r.src);
  } catch {
    return [];
  }
}

export function loadRecentResults(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RESULTS_KEY) || '[]') as string[];
  } catch {
    return [];
  }
}

export function savedResultsAsItems(results: string[]): ImageItem[] {
  return results.map((src, i) => ({
    id: `saved-${i}-${src.slice(12, 44)}`,
    name: `Saved ${i + 1}`,
    src,
    thumb: src,
  }));
}

export function persistRecentResults(results: string[]): void {
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(results.slice(0, 5)));
  } catch {
  }
}