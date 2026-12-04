import { useEffect, useRef } from 'react';
import { EXPLORER_CATEGORIES } from '../constants';
import { useKitchen } from '../hooks/useKitchen';
import type { ImageSource } from '../types';
import { ExplorerTiles } from './ExplorerTiles';
import { Icon } from './Icon';
import { Spinner } from './Spinner';

export function BrowseView() {
  const k = useKitchen();
  const endRef = useRef<HTMLDivElement>(null);
  const isStock = k.source === 'unsplash' || k.source === 'pixabay';
  const isWiki = k.source === 'wikimedia';
  const hasTopic = isStock || isWiki;
  const canSearchRemote = isStock || isWiki;

  const hasMore =
    k.source === 'emoji'
      ? k.emojiHasMore
      : k.source === 'wikimedia'
        ? k.wikiHasMore
        : k.source !== 'uploads' &&
          k.source !== 'saved' &&
          k.remote.length > 0 &&
          k.remote.length % 30 === 0;

  useEffect(() => {
    if (k.screen !== 'browse' || !hasMore || k.explorerLoading) return;
    const el = endRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (ents) => {
        if (!ents[0]?.isIntersecting) return;
        if (k.source === 'emoji') k.loadMoreEmoji();
        else void k.searchRemote(true);
      },
      { rootMargin: '120px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [k, hasMore, k.explorerLoading, k.searchRemote, k.loadMoreEmoji, k.source]);

  const queryDirty = k.query.trim().length > 0;

  return (
    <section className="view browseView" aria-label="Browse">
      <p className="hintLine">Slot {k.activeSlot + 1}</p>

      <div
        className={`controls${
          k.source === 'emoji' || k.source === 'saved' || k.source === 'uploads'
            ? ' single'
            : ''
        }`}
      >
        <label className="ctl">
          <span>Source</span>
          <select
            className="field sel"
            value={k.source}
            onChange={(e) => k.setSource(e.target.value as ImageSource)}
          >
            <option value="wikimedia">Wikimedia Commons</option>
            <option value="unsplash">Unsplash</option>
            <option value="pixabay">Pixabay</option>
            <option value="emoji">Emoji</option>
            <option value="uploads">My uploads</option>
            <option value="saved">Saved</option>
          </select>
        </label>
        {hasTopic && (
          <label className="ctl">
            <span>Topic</span>
            <select
              className="field sel"
              value={k.explorerCategory}
              onChange={(e) => void k.browseCategory(e.target.value)}
            >
              {EXPLORER_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}
        {k.source === 'uploads' && (
          <label className="ctl uploadCtl">
            <span>Upload</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={(e) => {
                void k.uploadFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>

      {k.source === 'saved' && (
        <p className="hintLine">
          Past generations on this device. Tap a tile for mix slot {k.activeSlot + 1}.
        </p>
      )}

      {k.source === 'uploads' && (
        <div className="searchRow">
          <input
            className="field"
            placeholder="Filter uploads…"
            value={k.query}
            onChange={(e) => k.setQuery(e.target.value)}
          />
          {queryDirty && (
            <button
              type="button"
              className="iconAction"
              onClick={() => k.setQuery('')}
              aria-label="Clear filter"
            >
              <Icon name="x" size={18} />
            </button>
          )}
        </div>
      )}

      {k.source === 'saved' && (
        <div className="searchRow">
          <input
            className="field"
            placeholder="Filter saved…"
            value={k.query}
            onChange={(e) => k.setQuery(e.target.value)}
          />
          {queryDirty && (
            <button
              type="button"
              className="iconAction"
              onClick={() => k.setQuery('')}
              aria-label="Clear filter"
            >
              <Icon name="x" size={18} />
            </button>
          )}
        </div>
      )}

      {k.source !== 'uploads' && k.source !== 'saved' && (
        <div className="searchRow">
          <input
            className="field"
            placeholder={
              k.source === 'emoji' ? 'Search emoji…' : 'Search photos…'
            }
            value={k.query}
            onChange={(e) => k.setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canSearchRemote) void k.searchRemote(false);
            }}
          />
          {queryDirty && (
            <>
              <button
                type="button"
                className="iconAction"
                onClick={() => k.setQuery('')}
                aria-label="Clear search"
              >
                <Icon name="x" size={18} />
              </button>
              {canSearchRemote && (
                <button
                  type="button"
                  className="iconAction primary"
                  disabled={k.explorerLoading}
                  onClick={() => void k.searchRemote(false)}
                  aria-label="Search"
                >
                  {k.explorerLoading ? (
                    <Spinner size={16} />
                  ) : (
                    <Icon name="search" size={18} />
                  )}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {k.explorerLoading && canSearchRemote && (
        <p className="hintLine rowHint">
          <Spinner size={14} /> Loading…
        </p>
      )}

      <ExplorerTiles
        items={k.explorerItems}
        selected={k.selected}
        onPick={k.pick}
      />
      <div ref={endRef} className="sentinel" aria-hidden />
      {!k.explorerItems.length && !k.explorerLoading && (
        <p className="hintLine">{k.galleryNotice}</p>
      )}

      {isWiki && (
        <p className="hintLine stockCredit">
          Media from{' '}
          <a
            href="https://commons.wikimedia.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikimedia Commons
          </a>
          . Free licenses; credit the author and link to the file page when you
          publish.
        </p>
      )}

      {isStock && (
        <p className="hintLine stockCredit">
          {k.source === 'unsplash' ? (
            <>
              Photos from{' '}
              <a
                href="https://unsplash.com?utm_source=simon_kitchen&utm_medium=referral"
                target="_blank"
                rel="noopener noreferrer"
              >
                Unsplash
              </a>
              . Credit photographers when you publish. Do not sell unmodified
              Unsplash photos as stock.
            </>
          ) : (
            <>
              Images from{' '}
              <a href="https://pixabay.com" target="_blank" rel="noopener noreferrer">
                Pixabay
              </a>
              . Content is for inspiration and remixing; follow the{' '}
              <a
                href="https://pixabay.com/service/license/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Pixabay license
              </a>
              .
            </>
          )}
        </p>
      )}
    </section>
  );
}