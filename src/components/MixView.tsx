import { STYLE_PRESETS, useKitchen } from '../hooks/useKitchen';
import { ExplorerTiles } from './ExplorerTiles';
import { Icon } from './Icon';
import { Spinner } from './Spinner';

const MIX_QUICK_PICK_LIMIT = 18;

export function MixView() {
  const k = useKitchen();

  return (
    <section className="view mixView" aria-label="Mix images">
      <div className="modeToggle" role="tablist" aria-label="Mode">
        <button
          type="button"
          role="tab"
          aria-selected={k.mode === 'combine'}
          className={k.mode === 'combine' ? 'on' : ''}
          onClick={() => k.setMode('combine')}
        >
          <Icon name="images" size={16} /> Two images
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={k.mode === 'text'}
          className={k.mode === 'text' ? 'on' : ''}
          onClick={() => k.setMode('text')}
        >
          <Icon name="pencil" size={16} /> Text
        </button>
      </div>

      {k.mode === 'combine' ? (
        <div className="combiner">
          {([0, 1] as const).flatMap((i) => [
            i === 1 ? (
              <span key="p" className="sym">
                +
              </span>
            ) : null,
            <button
              key={i}
              type="button"
              className={`slot${k.activeSlot === i ? ' on' : ''}`}
              onClick={() => k.focusSlot(i)}
              aria-label={`Image ${i + 1}`}
            >
              {k.selected[i] ? (
                <img src={k.selected[i]!.thumb || k.selected[i]!.src} alt="" />
              ) : (
                <Icon name="plus" size={22} />
              )}
            </button>,
            i === 1 ? (
              <span key="e" className="sym">
                =
              </span>
            ) : null,
          ])}
          <button
            type="button"
            className={`slot out${k.loading ? ' busy' : ''}`}
            disabled={k.loading}
            onClick={() => void k.generate()}
            aria-label={k.loading ? 'Generating' : 'Generate'}
          >
            {k.loading ? (
              <Spinner size={24} />
            ) : k.result ? (
              <img
                src={k.result}
                alt="Result"
                className="slotPreview"
                onClick={(e) => {
                  e.stopPropagation();
                  k.setZoom(k.result);
                }}
              />
            ) : (
              <Icon name="sparkles" size={20} />
            )}
          </button>
        </div>
      ) : (
        <textarea
          className="field area"
          rows={3}
          placeholder="Describe your logo…"
          value={k.textPrompt}
          onChange={(e) => k.setTextPrompt(e.target.value)}
        />
      )}

      <label className="ctl block">
        <span>Style</span>
        <select
          className="field sel"
          value={k.style}
          onChange={(e) => k.setStyle(e.target.value as (typeof STYLE_PRESETS)[number])}
        >
          {STYLE_PRESETS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      {k.style === 'Custom' && (
        <input
          className="field"
          placeholder="Custom style"
          value={k.customStyle}
          onChange={(e) => k.setCustomStyle(e.target.value)}
        />
      )}

      {k.status && (
        <p className="hintLine" role="status">
          {k.status}
        </p>
      )}

      {k.mode === 'combine' && (
        <div className="mixExplorer" aria-label="Quick pick">
          <div className="mixExplorerHead">
            <span>
              Quick pick <span className="mixSlotTag">slot {k.activeSlot + 1}</span>
            </span>
            <button type="button" className="textBtn" onClick={() => k.setScreen('browse')}>
              Browse all
            </button>
          </div>
          {k.explorerLoading && !k.explorerItems.length ? (
            <p className="hintLine rowHint">
              <Spinner size={14} /> Loading ideas…
            </p>
          ) : k.explorerItems.length ? (
            <ExplorerTiles
              className="mixExplorerGrid"
              items={k.explorerItems.slice(0, MIX_QUICK_PICK_LIMIT)}
              selected={k.selected}
              onPick={k.pick}
            />
          ) : (
            <p className="hintLine">
              {k.galleryNotice}{' '}
              <button type="button" className="textBtn" onClick={() => k.setScreen('browse')}>
                Open browse
              </button>
            </p>
          )}
        </div>
      )}
    </section>
  );
}