export type ImageSource =
  | 'wikimedia'
  | 'uploads'
  | 'unsplash'
  | 'pixabay'
  | 'emoji'
  | 'saved';

export type KitchenMode = 'combine' | 'text';

export type AppScreen = 'mix' | 'browse' | 'saved';

export type StylePreset =
  | 'Sticker'
  | 'Patch'
  | 'Logo'
  | 'Icon'
  | 'Comic'
  | '3D'
  | 'Pixel Art'
  | 'Custom';

export type ApiKeys = {
  gemini: string;
  unsplash: string;
  pixabay: string;
};

export type ImageItem = {
  id: string;
  name: string;
  src: string;
  thumb?: string;
  attribution?: string;
  /** Unicode glyph when source is emoji (grid display). */
  emojiChar?: string;
  stock?: 'unsplash' | 'pixabay' | 'wikimedia';
  unsplashPhotoId?: string;
  photoPageUrl?: string;
  photographerUrl?: string;
};

export type Settings = {
  keys: ApiKeys;
  model: string;
  transparent: boolean;
};