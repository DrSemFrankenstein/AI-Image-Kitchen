import { RANDOM_SEARCH_TERMS } from '../constants';
import type { ApiKeys, ImageItem } from '../types';

export async function searchUnsplash(
  accessKey: string,
  query: string,
  page: number,
): Promise<ImageItem[]> {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=30`;
  const res = await fetch(url, {
    referrerPolicy: 'no-referrer',
    headers: { Authorization: `Client-ID ${accessKey}`, 'Accept-Version': 'v1' },
  });
  const json = (await res.json()) as {
    errors?: string[];
    error?: string;
    results?: Array<{
      id: string;
      alt_description?: string | null;
      description?: string | null;
      urls: { regular: string; small: string };
      links?: { html?: string };
      user?: { name?: string; links?: { html?: string } };
    }>;
  };
  if (!res.ok) {
    throw new Error(json.errors?.join(', ') ?? json.error ?? `HTTP ${res.status}`);
  }
  return (json.results ?? []).map((x) => ({
    id: `u${x.id}`,
    name: x.alt_description || x.description || 'Unsplash photo',
    src: x.urls.regular,
    thumb: x.urls.small,
    attribution: x.user?.name,
    stock: 'unsplash' as const,
    unsplashPhotoId: x.id,
    photoPageUrl: x.links?.html,
    photographerUrl: x.user?.links?.html,
  }));
}

/** Unsplash API: call when a user selects a photo (download endpoint). */
export async function trackUnsplashDownload(
  accessKey: string,
  photoId: string,
): Promise<void> {
  await fetch(
    `https://api.unsplash.com/photos/${encodeURIComponent(photoId)}/download`,
    {
      referrerPolicy: 'no-referrer',
      headers: { Authorization: `Client-ID ${accessKey}`, 'Accept-Version': 'v1' },
    },
  );
}

export async function searchPixabay(
  apiKey: string,
  query: string,
  page: number,
): Promise<ImageItem[]> {
  const url = `https://pixabay.com/api/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(query)}&page=${page}&per_page=30&image_type=photo&safesearch=true`;
  const res = await fetch(url, { referrerPolicy: 'no-referrer' });
  const json = (await res.json()) as {
    hits?: Array<{
      id: number;
      tags?: string;
      largeImageURL?: string;
      webformatURL?: string;
      previewURL?: string;
    }>;
  };
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (json.hits ?? []).map((x) => ({
    id: `p${x.id}`,
    name: x.tags || 'Pixabay photo',
    src: x.largeImageURL || x.webformatURL || '',
    thumb: x.previewURL,
    stock: 'pixabay' as const,
    photoPageUrl: `https://pixabay.com/photos/id-${x.id}/`,
  }));
}

export function pickStockProvider(keys: ApiKeys): 'unsplash' | 'pixabay' | null {
  const hasU = Boolean(keys.unsplash);
  const hasP = Boolean(keys.pixabay);
  if (hasU && hasP) return Math.random() < 0.5 ? 'unsplash' : 'pixabay';
  if (hasU) return 'unsplash';
  if (hasP) return 'pixabay';
  return null;
}

function shufflePick<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

async function searchOnce(
  provider: 'unsplash' | 'pixabay',
  keys: ApiKeys,
): Promise<ImageItem[]> {
  const term = RANDOM_SEARCH_TERMS[Math.floor(Math.random() * RANDOM_SEARCH_TERMS.length)];
  const page = 1 + Math.floor(Math.random() * 8);
  const key = keys[provider];
  if (!key) return [];
  return provider === 'unsplash'
    ? searchUnsplash(key, term, page)
    : searchPixabay(key, term, page);
}

function takeDistinctFromHits(
  hits: ImageItem[],
  seenIds: Set<string>,
  seenSrc: Set<string>,
): ImageItem | null {
  for (const item of shufflePick(hits, hits.length)) {
    if (seenIds.has(item.id) || seenSrc.has(item.src)) continue;
    seenIds.add(item.id);
    seenSrc.add(item.src);
    return item;
  }
  return null;
}

/** Fetch random stock photos (Unsplash and/or Pixabay). */
export async function fetchRandomStock(keys: ApiKeys, count: number): Promise<ImageItem[]> {
  if (!pickStockProvider(keys)) {
    throw new Error('Add Unsplash or Pixabay key in Settings');
  }

  const out: ImageItem[] = [];
  const seenIds = new Set<string>();
  const seenSrc = new Set<string>();
  let attempts = 0;
  const maxAttempts = count >= 2 ? count * 6 : 6;

  while (out.length < count && attempts < maxAttempts) {
    attempts++;
    const provider = pickStockProvider(keys);
    if (!provider) break;
    const hits = await searchOnce(provider, keys);
    if (!hits.length) continue;

    if (count >= 2) {
      const one = takeDistinctFromHits(hits, seenIds, seenSrc);
      if (one) out.push(one);
    } else {
      for (const item of shufflePick(hits, hits.length)) {
        if (seenIds.has(item.id)) continue;
        seenIds.add(item.id);
        seenSrc.add(item.src);
        out.push(item);
        break;
      }
    }
  }

  if (out.length < count) {
    throw new Error('Could not load enough random photos. Try again or search in Browse.');
  }
  return out;
}