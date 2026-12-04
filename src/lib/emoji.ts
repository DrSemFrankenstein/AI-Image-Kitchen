import { EMOJI_LIST, type EmojiEntry } from '../data/emojis';
import type { ImageItem } from '../types';

export type { EmojiEntry };

const pngCache = new Map<string, string>();

export function emojiId(ch: string): string {
  return `emoji-${Array.from(ch)
    .map((c) => c.codePointAt(0)!.toString(16))
    .join('_')}`;
}

export function filterEmojis(query: string): EmojiEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return EMOJI_LIST;
  const terms = q.split(/\s+/).filter(Boolean);
  return EMOJI_LIST.filter(
    (x) =>
      x.e.includes(q) ||
      terms.every((term) => x.n.split(/\s+/).some((w) => w.startsWith(term))),
  );
}

export function emojiToPng(ch: string): string {
  const hit = pngCache.get(ch);
  if (hit) return hit;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font =
    '400 340px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",emoji,sans-serif';
  ctx.fillText(ch, size / 2, size * 0.54);
  const src = canvas.toDataURL('image/png');
  pngCache.set(ch, src);
  return src;
}

export function emojiItem(entry: { e: string; n: string }): ImageItem {
  const src = emojiToPng(entry.e);
  return {
    id: emojiId(entry.e),
    name: entry.n,
    src,
    thumb: src,
    emojiChar: entry.e,
  };
}

export function pickRandomEmojis(count: number, query: string): ImageItem[] {
  const pool = filterEmojis(query);
  if (pool.length < count) {
    throw new Error('Not enough emoji match. Clear search or pick manually.');
  }
  const usedIdx = new Set<number>();
  const usedChar = new Set<string>();
  const out: ImageItem[] = [];
  let guard = 0;
  while (out.length < count && guard < pool.length * 4) {
    guard++;
    const i = Math.floor(Math.random() * pool.length);
    if (usedIdx.has(i)) continue;
    const entry = pool[i];
    if (count > 1 && usedChar.has(entry.e)) continue;
    usedIdx.add(i);
    usedChar.add(entry.e);
    out.push(emojiItem(entry));
  }
  if (out.length < count) {
    throw new Error('Not enough different emoji. Clear search or pick manually.');
  }
  return out;
}