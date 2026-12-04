import type { StylePreset } from './types';

export const STYLE_PRESETS: StylePreset[] = [
  'Sticker',
  'Patch',
  'Logo',
  'Icon',
  'Comic',
  '3D',
  'Pixel Art',
  'Custom',
];

export const DEFAULT_MODEL = 'gemini-2.5-flash-image';

/** Explorer categories (Emoji Kitchen–style browse). */
export const EXPLORER_CATEGORIES = [
  'Nature',
  'Animals',
  'Business',
  'Food',
  'Technology',
  'Architecture',
  'People',
  'Abstract',
] as const;

export const RANDOM_SEARCH_TERMS = [
  'nature',
  'animal',
  'minimal logo',
  'icon',
  'portrait',
  'city',
  'food',
  'flower',
  'sport',
  'technology',
  'pattern',
  'wildlife',
] as const;