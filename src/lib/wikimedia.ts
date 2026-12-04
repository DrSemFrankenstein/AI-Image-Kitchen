import { RANDOM_SEARCH_TERMS } from '../constants';
import type { ImageItem } from '../types';

const API = 'https://commons.wikimedia.org/w/api.php';

type WikiPage = {
  pageid: number;
  title: string;
  imageinfo?: Array<{
    thumburl?: string;
    url?: string;
    descriptionurl?: string;
    extmetadata?: Record<string, { value?: string }>;
  }>;
};

type WikiSearchResult = {
  items: ImageItem[];
  nextOffset: number | null;
};

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, '').trim();
}

function pageToItem(page: WikiPage): ImageItem | null {
  const info = page.imageinfo?.[0];
  const src = info?.url || info?.thumburl;
  if (!src) return null;
  const fileTitle = page.title.replace(/^File:/, '');
  const artist = info.extmetadata?.Artist?.value;
  return {
    id: `w${page.pageid}`,
    name: fileTitle.replace(/_/g, ' '),
    src,
    thumb: info.thumburl || src,
    attribution: artist ? stripHtml(artist) : undefined,
    stock: 'wikimedia',
    photoPageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
  };
}

export async function searchWikimedia(
  query: string,
  offset = 0,
  limit = 30,
): Promise<WikiSearchResult> {
  const q = query.trim() || 'nature';
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrsearch: `filetype:bitmap ${q}`,
    gsrnamespace: '6',
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|thumburl|extmetadata',
    iiurlwidth: '320',
  });
  if (offset > 0) params.set('gsroffset', String(offset));

  const res = await fetch(`${API}?${params}`, { referrerPolicy: 'no-referrer' });
  const json = (await res.json()) as {
    error?: { info?: string };
    query?: { pages?: Record<string, WikiPage> };
    continue?: { gsroffset?: number };
  };
  if (!res.ok || json.error) {
    throw new Error(json.error?.info ?? `Wikimedia HTTP ${res.status}`);
  }

  const pages = Object.values(json.query?.pages ?? {});
  const items: ImageItem[] = [];
  for (const page of pages) {
    if (page.pageid < 0) continue;
    const item = pageToItem(page);
    if (item) items.push(item);
  }
  const next = json.continue?.gsroffset;
  return { items, nextOffset: next != null ? next : null };
}

export async function fetchRandomWikimedia(count: number): Promise<ImageItem[]> {
  const out: ImageItem[] = [];
  const seenIds = new Set<string>();
  const seenSrc = new Set<string>();
  let attempts = 0;

  while (out.length < count && attempts < count * 6) {
    attempts++;
    const term = RANDOM_SEARCH_TERMS[Math.floor(Math.random() * RANDOM_SEARCH_TERMS.length)];
    const offset = Math.floor(Math.random() * 4) * 30;
    const { items } = await searchWikimedia(term, offset, 30);
    for (const item of items) {
      if (seenIds.has(item.id) || seenSrc.has(item.src)) continue;
      seenIds.add(item.id);
      seenSrc.add(item.src);
      out.push(item);
      if (out.length >= count) break;
    }
  }

  if (out.length < count) {
    throw new Error('Could not load enough Wikimedia photos. Try again or search in Browse.');
  }
  return out;
}