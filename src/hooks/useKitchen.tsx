import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_MODEL, EXPLORER_CATEGORIES, STYLE_PRESETS } from '../constants';
import { buildPrompt, generateWithGemini } from '../lib/gemini';
import { readFileAsDataUrl } from '../lib/image';
import { dataUrlWithoutNearWhiteBg } from '../lib/export';
import {
  loadCreations,
  loadRecentResults,
  persistRecentResults,
  saveCreation,
  savedResultsAsItems,
} from '../lib/storage';
import { emojiItem, filterEmojis, pickRandomEmojis } from '../lib/emoji';
import {
  fetchRandomStock,
  searchPixabay,
  searchUnsplash,
  trackUnsplashDownload,
} from '../lib/stock';
import { fetchRandomWikimedia, searchWikimedia } from '../lib/wikimedia';
import type {
  AppScreen,
  ImageItem,
  ImageSource,
  KitchenMode,
  Settings,
  StylePreset,
} from '../types';

type KitchenState = {
  mode: KitchenMode;
  style: StylePreset;
  customStyle: string;
  extraPrompt: string;
  textPrompt: string;
  source: ImageSource;
  explorerCategory: string;
  selected: [ImageItem | null, ImageItem | null];
  uploads: ImageItem[];
  remote: ImageItem[];
  result: string | null;
  results: string[];
  activeSlot: 0 | 1;
  query: string;
  nextPage: number;
  remoteQuery: string;
  loading: boolean;
  randomLoading: boolean;
  explorerLoading: boolean;
  status: string;
  settings: Settings;
  zoomSrc: string | null;
  exportSrc: string | null;
  settingsOpen: boolean;
  screen: AppScreen;
};

type KitchenActions = {
  setMode: (m: KitchenMode) => void;
  setStyle: (s: StylePreset) => void;
  setCustomStyle: (v: string) => void;
  setExtraPrompt: (v: string) => void;
  setTextPrompt: (v: string) => void;
  setSource: (s: ImageSource) => void;
  setQuery: (q: string) => void;
  setActiveSlot: (i: 0 | 1) => void;
  focusSlot: (i: 0 | 1) => void;
  openSettings: () => void;
  closeSettings: () => void;
  saveSettings: (s: Settings) => void;
  pick: (item: ImageItem) => void;
  clearSlot: (i: 0 | 1) => void;
  clearAll: () => void;
  uploadFiles: (files: FileList | null) => Promise<void>;
  searchRemote: (more?: boolean, queryOverride?: string) => Promise<void>;
  browseCategory: (label: string) => Promise<void>;
  randomSlot: (i: 0 | 1) => Promise<void>;
  randomBoth: () => Promise<void>;
  generate: () => Promise<void>;
  setZoom: (src: string | null) => void;
  setExport: (src: string | null) => void;
  selectResult: (src: string) => void;
  setScreen: (s: AppScreen) => void;
  loadMoreEmoji: () => void;
  emojiHasMore: boolean;
  wikiHasMore: boolean;
};

type Ctx = KitchenState &
  KitchenActions & {
    galleryNotice: string;
    explorerItems: ImageItem[];
  };

const KitchenContext = createContext<Ctx | null>(null);

function pickRandomSaved(count: number, results: string[]): ImageItem[] {
  const pool = savedResultsAsItems(results);
  if (pool.length < count) {
    throw new Error('Not enough saved images. Generate more first.');
  }
  const used = new Set<string>();
  const out: ImageItem[] = [];
  let guard = 0;
  while (out.length < count && guard < pool.length * 4) {
    guard++;
    const item = pool[Math.floor(Math.random() * pool.length)];
    if (used.has(item.id)) continue;
    used.add(item.id);
    out.push(item);
  }
  if (out.length < count) {
    throw new Error('Not enough different saved images.');
  }
  return out;
}

export function KitchenProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<KitchenMode>('combine');
  const [style, setStyle] = useState<StylePreset>('Logo');
  const [customStyle, setCustomStyle] = useState('');
  const [extraPrompt, setExtraPrompt] = useState('');
  const [textPrompt, setTextPrompt] = useState('');
  const [source, setSourceState] = useState<ImageSource>('wikimedia');
  const [explorerCategory, setExplorerCategory] = useState<string>(EXPLORER_CATEGORIES[0]);
  const [selected, setSelected] = useState<[ImageItem | null, ImageItem | null]>([
    null,
    null,
  ]);
  const [uploads, setUploads] = useState<ImageItem[]>([]);
  const [remote, setRemote] = useState<ImageItem[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [results, setResults] = useState<string[]>(() => loadRecentResults());
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [query, setQuery] = useState('');
  const [nextPage, setNextPage] = useState(1);
  const [remoteQuery, setRemoteQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [randomLoading, setRandomLoading] = useState(false);
  const [explorerLoading, setExplorerLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [settings, setSettings] = useState<Settings>({
    keys: { gemini: '', unsplash: '', pixabay: '' },
    model: DEFAULT_MODEL,
    transparent: false,
  });
  const [zoomSrc, setZoom] = useState<string | null>(null);
  const [exportSrc, setExport] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [screen, setScreen] = useState<AppScreen>('mix');
  const [explorerBootstrapped, setExplorerBootstrapped] = useState(false);
  const [emojiLimit, setEmojiLimit] = useState(120);
  const [wikiOffset, setWikiOffset] = useState(0);
  const [wikiHasMore, setWikiHasMore] = useState(false);

  useEffect(() => {
    loadCreations().then((rows) => {
      if (rows.length) setResults(rows);
    });
  }, []);

  const loadWikimediaBrowse = useCallback(async (label: string) => {
    setExplorerCategory(label);
    setQuery(label);
    setRemote([]);
    setWikiOffset(0);
    setRemoteQuery(label);
    setExplorerLoading(true);
    try {
      const { items, nextOffset } = await searchWikimedia(label, 0);
      setRemote(items);
      setWikiOffset(nextOffset ?? 0);
      setWikiHasMore(nextOffset != null);
    } catch (e) {
      setStatus(`Browse error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setExplorerLoading(false);
    }
  }, []);

  const setSource = useCallback(
    (s: ImageSource) => {
      setSourceState(s);
      setQuery('');
      setEmojiLimit(120);
      if (s === 'uploads' || s === 'emoji' || s === 'saved') return;
      setRemote([]);
      setNextPage(1);
      setWikiOffset(0);
      if (s === 'wikimedia') void loadWikimediaBrowse(explorerCategory);
    },
    [explorerCategory, loadWikimediaBrowse],
  );

  const searchRemote = useCallback(
    async (more = false, queryOverride?: string) => {
      if (source === 'uploads' || source === 'emoji' || source === 'saved') return;

      if (source === 'wikimedia') {
        const q = (queryOverride ?? query).trim() || remoteQuery || explorerCategory;
        if (!more) {
          setRemote([]);
          setWikiOffset(0);
          setRemoteQuery(q);
        }
        const offset = more ? wikiOffset : 0;
        setExplorerLoading(true);
        setStatus('Searching Wikimedia Commons…');
        try {
          const { items, nextOffset } = await searchWikimedia(q, offset);
          setRemote((prev) => (more ? [...prev, ...items] : items));
          setWikiOffset(nextOffset ?? 0);
          setWikiHasMore(nextOffset != null);
          setStatus('');
        } catch (e) {
          setStatus(`Search error: ${e instanceof Error ? e.message : String(e)}`);
        } finally {
          setExplorerLoading(false);
        }
        return;
      }

      const key =
        source === 'unsplash' ? settings.keys.unsplash : settings.keys.pixabay;
      if (!key) {
        setSettingsOpen(true);
        setStatus(`Add your ${source} key in Settings first.`);
        return;
      }
      const q = (queryOverride ?? query).trim();
      if (!q) {
        setStatus('Enter a search term.');
        return;
      }
      const page = more ? nextPage : 1;
      if (!more) {
        setRemote([]);
        setNextPage(1);
        setRemoteQuery(q);
      }
      setExplorerLoading(true);
      setStatus(`Searching ${source}…`);
      try {
        const hits =
          source === 'unsplash'
            ? await searchUnsplash(key, more ? remoteQuery : q, page)
            : await searchPixabay(key, more ? remoteQuery : q, page);
        setRemote((prev) => (more ? [...prev, ...hits] : hits));
        setNextPage(page + 1);
        setStatus('');
      } catch (e) {
        setStatus(
          `Search error: ${e instanceof Error ? e.message : String(e)}`,
        );
      } finally {
        setExplorerLoading(false);
      }
    },
    [
      source,
      settings.keys,
      query,
      nextPage,
      remoteQuery,
      wikiOffset,
      explorerCategory,
    ],
  );

  const browseCategory = useCallback(
    async (label: string) => {
      if (source === 'emoji' || source === 'saved') return;
      setExplorerCategory(label);

      if (source === 'wikimedia' || source === 'uploads') {
        if (source === 'uploads') setSourceState('wikimedia');
        await loadWikimediaBrowse(label);
        return;
      }

      const activeSource: 'unsplash' | 'pixabay' =
        source === 'unsplash' || source === 'pixabay'
          ? source
          : settings.keys.unsplash
            ? 'unsplash'
            : 'pixabay';
      const key = settings.keys[activeSource];
      if (!key) {
        setSettingsOpen(true);
        setStatus(`Add your ${activeSource} key to browse photos.`);
        return;
      }
      setQuery(label);
      setSourceState(activeSource);
      setRemote([]);
      setNextPage(1);
      setRemoteQuery(label);
      setExplorerLoading(true);
      try {
        const hits =
          activeSource === 'unsplash'
            ? await searchUnsplash(key, label, 1)
            : await searchPixabay(key, label, 1);
        setRemote(hits);
        setNextPage(2);
      } catch (e) {
        setStatus(`Browse error: ${e instanceof Error ? e.message : String(e)}`);
      } finally {
        setExplorerLoading(false);
      }
    },
    [source, settings.keys, loadWikimediaBrowse],
  );

  useEffect(() => {
    if (explorerBootstrapped) return;
    setExplorerBootstrapped(true);
    void browseCategory(EXPLORER_CATEGORIES[0]);
  }, [explorerBootstrapped, browseCategory]);

  useEffect(() => {
    setEmojiLimit(120);
  }, [query, source]);

  const pick = useCallback(
    (item: ImageItem) => {
      if (item.stock === 'unsplash' && item.unsplashPhotoId && settings.keys.unsplash) {
        trackUnsplashDownload(settings.keys.unsplash, item.unsplashPhotoId).catch(
          () => {},
        );
      }
      setMode('combine');
      setSelected((prev) => {
        const next = [...prev] as [ImageItem | null, ImageItem | null];
        next[activeSlot] = item;
        return next;
      });
      setResult(null);
      setStatus('');
      setScreen('mix');
      setActiveSlot((activeSlot === 0 ? 1 : 0) as 0 | 1);
    },
    [activeSlot, settings.keys.unsplash],
  );

  const focusSlot = useCallback((i: 0 | 1) => {
    setActiveSlot(i);
    setScreen('browse');
  }, []);

  const galleryNotice = useMemo(() => {
    if (source === 'uploads') {
      const q = query.toLowerCase();
      const items = uploads.filter((x) => x.name.toLowerCase().includes(q));
      return items.length
        ? `${items.length} upload(s)`
        : 'Upload images to use them here.';
    }
    if (source === 'emoji') {
      const n = filterEmojis(query).length;
      return n
        ? `${n} emoji · showing ${Math.min(n, emojiLimit)}`
        : 'No emoji match.';
    }
    if (source === 'saved') {
      const items = savedResultsAsItems(results).filter((x) =>
        x.name.toLowerCase().includes(query.toLowerCase()),
      );
      return items.length
        ? `${items.length} saved · slot ${activeSlot + 1}`
        : 'Generate images first, or open the Saved tab.';
    }
    if (source === 'wikimedia') {
      if (explorerLoading) return `Loading ${explorerCategory} from Wikimedia…`;
      return remote.length
        ? `${remote.length} Commons files · slot ${activeSlot + 1}`
        : 'Pick a topic or search Wikimedia Commons (free, no API key).';
    }
    if (explorerLoading) return `Loading ${explorerCategory}…`;
    return remote.length
      ? `${remote.length} photos · slot ${activeSlot + 1}`
      : 'Search or pick a category. Keys for Unsplash/Pixabay.';
  }, [
    source,
    query,
    uploads,
    remote.length,
    explorerLoading,
    explorerCategory,
    activeSlot,
    emojiLimit,
    results,
  ]);

  const explorerItems = useMemo(() => {
    if (source === 'uploads') {
      const q = query.toLowerCase();
      return uploads.filter((x) => x.name.toLowerCase().includes(q));
    }
    if (source === 'saved') {
      const q = query.toLowerCase();
      return savedResultsAsItems(results).filter((x) =>
        x.name.toLowerCase().includes(q),
      );
    }
    if (source === 'emoji') {
      return filterEmojis(query).slice(0, emojiLimit).map(emojiItem);
    }
    return remote;
  }, [source, query, uploads, remote, emojiLimit, results]);

  const loadMoreEmoji = useCallback(() => {
    setEmojiLimit((n) => n + 120);
  }, []);

  const uploadFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;
      const added: ImageItem[] = [];
      for (const f of Array.from(files)) {
        if (!/^image\/(png|jpeg|webp)$/.test(f.type)) continue;
        if (f.size > 15 * 1024 * 1024) {
          setStatus(`Skipped ${f.name}: larger than 15 MB`);
          continue;
        }
        const src = await readFileAsDataUrl(f);
        added.push({
          id: `local-${Date.now()}-${Math.random()}`,
          name: f.name,
          src,
          thumb: src,
        });
      }
      if (added.length) {
        setUploads((u) => [...added, ...u]);
        setSource('uploads');
        if (added.length === 1) pick(added[0]);
      }
    },
    [pick, setSource],
  );

  const applyRandom = useCallback(
    async (count: number, slotIndex?: 0 | 1) => {
      setRandomLoading(true);
      setStatus('Loading random…');
      try {
        const picked =
          source === 'emoji'
            ? pickRandomEmojis(count, query)
            : source === 'saved'
              ? pickRandomSaved(count, results)
              : source === 'wikimedia'
                ? await fetchRandomWikimedia(count)
                : await fetchRandomStock(settings.keys, count);
        if (
          source !== 'emoji' &&
          source !== 'saved' &&
          source !== 'wikimedia'
        ) {
          setRemote((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...picked.filter((p) => !ids.has(p.id)), ...prev];
          });
          setSourceState(settings.keys.unsplash ? 'unsplash' : 'pixabay');
        } else if (source === 'wikimedia') {
          setRemote((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...picked.filter((p) => !ids.has(p.id)), ...prev];
          });
        }
        if (count === 1 && slotIndex !== undefined) {
          setSelected((prev) => {
            const next = [...prev] as [ImageItem | null, ImageItem | null];
            next[slotIndex] = picked[0];
            return next;
          });
        } else if (count >= 2) {
          setSelected([picked[0], picked[1]]);
          setActiveSlot(0);
        }
        setResult(null);
        setStatus('Random selection ready');
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        setStatus(msg);
        if (msg.includes('Settings')) setSettingsOpen(true);
      } finally {
        setRandomLoading(false);
      }
    },
    [settings.keys, source, query, results],
  );

  const randomSlot = useCallback(
    async (i: 0 | 1) => {
      setActiveSlot(i);
      await applyRandom(1, i);
    },
    [applyRandom],
  );

  const randomBoth = useCallback(async () => {
    await applyRandom(2);
  }, [applyRandom]);

  const generate = useCallback(async () => {
    if (loading) return;
    if (!settings.keys.gemini) {
      setSettingsOpen(true);
      setStatus('Enter your Gemini API key first');
      return;
    }
    if (mode === 'combine' && selected.some((x) => !x)) {
      setStatus('Choose two images in Browse or Quick pick');
      return;
    }
    if (mode === 'text' && !textPrompt.trim()) {
      setStatus('Describe the image first');
      return;
    }
    setLoading(true);
    setStatus('Preparing image request...');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 120_000);
    try {
      const prompt = buildPrompt({
        mode,
        style,
        customStyle,
        textPrompt,
        extraPrompt,
        transparent: settings.transparent,
      });
      setStatus('Generating with Gemini…');
      let dataUrl = await generateWithGemini({
        apiKey: settings.keys.gemini,
        model: settings.model,
        mode,
        selected,
        prompt,
        signal: controller.signal,
      });
      if (settings.transparent) {
        setStatus('Removing background…');
        dataUrl = await dataUrlWithoutNearWhiteBg(dataUrl);
      }
      setResult(dataUrl);
      setResults((r) => {
        const next = [dataUrl, ...r].slice(0, 40);
        persistRecentResults(next);
        return next;
      });
      saveCreation(dataUrl).catch(console.warn);
      setStatus('Your creation is ready');
    } catch (e) {
      const msg =
        e instanceof Error
          ? e.name === 'AbortError'
            ? 'Request timed out'
            : e.message
          : String(e);
      setStatus(`Error: ${msg}`);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }, [
    loading,
    settings,
    mode,
    selected,
    textPrompt,
    style,
    customStyle,
    extraPrompt,
  ]);

  const value: Ctx = {
    mode,
    style,
    customStyle,
    extraPrompt,
    textPrompt,
    source,
    explorerCategory,
    selected,
    uploads,
    remote,
    result,
    results,
    activeSlot,
    query,
    nextPage,
    remoteQuery,
    loading,
    randomLoading,
    explorerLoading,
    status,
    settings,
    zoomSrc,
    exportSrc,
    settingsOpen,
    screen,
    galleryNotice,
    explorerItems,
    loadMoreEmoji,
    emojiHasMore:
      source === 'emoji' && filterEmojis(query).length > emojiLimit,
    wikiHasMore,
    setScreen,
    setMode,
    setStyle,
    setCustomStyle,
    setExtraPrompt,
    setTextPrompt,
    setSource,
    setQuery,
    setActiveSlot,
    focusSlot,
    openSettings: () => setSettingsOpen(true),
    closeSettings: () => setSettingsOpen(false),
    saveSettings: (s) => {
      setSettings(s);
      setSettingsOpen(false);
      setExplorerBootstrapped(false);
      setStatus('Settings saved for this session');
    },
    pick,
    clearSlot: (i) => {
      setSelected((prev) => {
        const next = [...prev] as [ImageItem | null, ImageItem | null];
        next[i] = null;
        return next;
      });
    },
    clearAll: () => {
      setSelected([null, null]);
      setActiveSlot(0);
      setResult(null);
      setStatus('Selection cleared');
    },
    uploadFiles,
    searchRemote,
    browseCategory,
    randomSlot,
    randomBoth,
    generate,
    setZoom,
    setExport: (src) => setExport(src),
    selectResult: (src) => {
      setZoom(src);
    },
  };

  return (
    <KitchenContext.Provider value={value}>{children}</KitchenContext.Provider>
  );
}

export function useKitchen(): Ctx {
  const ctx = useContext(KitchenContext);
  if (!ctx) throw new Error('useKitchen outside provider');
  return ctx;
}

export { STYLE_PRESETS };