import type { ImageItem } from '../types';

type Props = {
  items: ImageItem[];
  selected: [ImageItem | null, ImageItem | null];
  onPick: (item: ImageItem) => void;
  className?: string;
};

export function ExplorerTiles({ items, selected, onPick, className }: Props) {
  return (
    <div className={className ? `grid ${className}` : 'grid'}>
      {items.map((it) => {
        const picked = selected.some((s) => s?.id === it.id);
        return (
          <button
            key={it.id}
            type="button"
            className={`tile${picked ? ' on' : ''}${it.emojiChar ? ' emojiTile' : ''}`}
            onClick={() => onPick(it)}
          >
            {it.emojiChar ? (
              <span className="emojiGlyph" aria-hidden>
                {it.emojiChar}
              </span>
            ) : (
              <img src={it.thumb || it.src} alt="" loading="lazy" />
            )}
          </button>
        );
      })}
    </div>
  );
}