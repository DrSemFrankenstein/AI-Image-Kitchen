import { useEffect, useState } from 'react';
import type { Settings } from '../types';
import { useKitchen } from '../hooks/useKitchen';
import { Icon } from './Icon';

export function SettingsModal() {
  const { settingsOpen, closeSettings, saveSettings, settings } = useKitchen();
  const [draft, setDraft] = useState<Settings>(settings);

  useEffect(() => {
    if (settingsOpen) setDraft(settings);
  }, [settingsOpen, settings]);

  useEffect(() => {
    if (!settingsOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [settingsOpen]);

  if (!settingsOpen) return null;

  return (
    <div
      className="modal settingsModal"
      role="dialog"
      aria-modal
      aria-labelledby="settings-title"
      onClick={(e) => e.target === e.currentTarget && closeSettings()}
    >
      <div className="dialog settingsDialog">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2 id="settings-title">BYOK Settings</h2>
          <button type="button" className="btn iconbtn" onClick={closeSettings} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <p className="notice">
          Keys stay in memory for this session only. They are sent directly from your browser to
          each API. See PRIVACY.md and DISCLAIMER.md in the repository (also linked from README).
        </p>

        <div className="fieldGroup">
          <label htmlFor="keyGemini">Gemini API key</label>
          <a
            className="keyLink"
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get Gemini API key
          </a>
          <input
            id="keyGemini"
            className="field"
            type="password"
            autoComplete="off"
            value={draft.keys.gemini}
            onChange={(e) =>
              setDraft((d) => ({ ...d, keys: { ...d.keys, gemini: e.target.value.trim() } }))
            }
            placeholder="Paste Gemini API key"
          />
        </div>

        <div className="fieldGroup">
          <label htmlFor="modelInput">Gemini image model</label>
          <a
            className="keyLink"
            href="https://ai.google.dev/gemini-api/docs/models"
            target="_blank"
            rel="noopener noreferrer"
          >
            Model list (Google AI)
          </a>
          <input
            id="modelInput"
            className="field"
            value={draft.model}
            onChange={(e) => setDraft((d) => ({ ...d, model: e.target.value.trim() }))}
            placeholder="gemini-2.5-flash-image"
          />
        </div>

        <label className="check">
          <input
            type="checkbox"
            checked={draft.transparent}
            onChange={(e) => setDraft((d) => ({ ...d, transparent: e.target.checked }))}
          />
          Request transparent background (PNG)
        </label>
        <p className="hintLine settingsHint">
          Asks Gemini for a flat white backdrop, then removes it in the browser. Works best
          on logos and icons; colored scenes may keep some background.
        </p>

        <div className="fieldGroup">
          <label htmlFor="keyUnsplash">Unsplash access key</label>
          <a
            className="keyLink"
            href="https://unsplash.com/developers"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get Unsplash access key
          </a>
          <input
            id="keyUnsplash"
            className="field"
            type="password"
            autoComplete="off"
            value={draft.keys.unsplash}
            onChange={(e) =>
              setDraft((d) => ({ ...d, keys: { ...d.keys, unsplash: e.target.value.trim() } }))
            }
            placeholder="Unsplash Access Key"
          />
        </div>

        <div className="fieldGroup">
          <label htmlFor="keyPixabay">Pixabay API key</label>
          <a
            className="keyLink"
            href="https://pixabay.com/api/docs/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Get Pixabay API key
          </a>
          <input
            id="keyPixabay"
            className="field"
            type="password"
            autoComplete="off"
            value={draft.keys.pixabay}
            onChange={(e) =>
              setDraft((d) => ({ ...d, keys: { ...d.keys, pixabay: e.target.value.trim() } }))
            }
            placeholder="Pixabay API key"
          />
        </div>
        <button type="button" className="btn primary" style={{ width: '100%' }} onClick={() => saveSettings(draft)}>
          Save keys
        </button>
      </div>
    </div>
  );
}