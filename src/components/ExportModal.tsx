import { useState } from 'react';
import { EXPORT_SIZES, exportFile } from '../lib/export';
import { useKitchen } from '../hooks/useKitchen';
import { Icon } from './Icon';

export function ExportModal() {
  const { exportSrc, setExport, setZoom, settings } = useKitchen();
  const [format, setFormat] = useState('png');
  const [size, setSize] = useState(512);
  const [removeBg, setRemoveBg] = useState(settings.transparent);
  const [msg, setMsg] = useState('');

  if (!exportSrc) return null;

  const run = async (fn: () => Promise<void>) => {
    try {
      setMsg('Preparing…');
      await fn();
      setMsg('Download started');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div
      className="modal"
      role="dialog"
      aria-modal
      onClick={(e) => e.target === e.currentTarget && setExport(null)}
    >
      <div className="dialog">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h2>Download image</h2>
          <button type="button" className="btn iconbtn" onClick={() => setExport(null)} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <button
          type="button"
          className="previewTap"
          onClick={() => setZoom(exportSrc)}
          aria-label="Enlarge preview"
        >
          <img className="previewimg short" src={exportSrc} alt="Export preview" />
          <span className="previewTapHint">
            <Icon name="expand" size={16} /> Tap to enlarge
          </span>
        </button>
        <label htmlFor="exportFormat">Format</label>
        <select id="exportFormat" className="field" value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="png">PNG</option>
          <option value="webp">WebP</option>
          <option value="svg">SVG (embedded bitmap)</option>
          <option value="original">Original</option>
        </select>
        <label htmlFor="exportSize">Size</label>
        <select id="exportSize" className="field" value={size} onChange={(e) => setSize(Number(e.target.value))}>
          {EXPORT_SIZES.map((n) => (
            <option key={n} value={n}>
              {n ? `${n} × ${n}` : 'Original dimensions'}
            </option>
          ))}
        </select>
        <label className="check">
          <input type="checkbox" checked={removeBg} onChange={(e) => setRemoveBg(e.target.checked)} />
          Remove near-white background
        </label>
        <div className="row">
          <button
            type="button"
            className="btn primary grow"
            onClick={() => run(() => exportFile(exportSrc, format, size, removeBg))}
          >
            Download
          </button>
          <button
            type="button"
            className="btn"
            onClick={() =>
              run(async () => {
                for (const n of [16, 32, 48, 180, 192, 256, 512]) {
                  await exportFile(exportSrc, 'png', n, removeBg);
                }
              })
            }
          >
            PWA icon sizes
          </button>
        </div>
        {msg && <p className="notice">{msg}</p>}
      </div>
    </div>
  );
}