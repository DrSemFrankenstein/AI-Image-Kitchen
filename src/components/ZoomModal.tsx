import { useEffect } from 'react';
import { useKitchen } from '../hooks/useKitchen';
import { Icon } from './Icon';

export function ZoomModal() {
  const { zoomSrc, setZoom, setExport } = useKitchen();

  useEffect(() => {
    if (!zoomSrc) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(null);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoomSrc, setZoom]);

  if (!zoomSrc) return null;

  return (
    <div
      className="modal zoomModal"
      role="dialog"
      aria-modal
      aria-label="Image preview"
      onClick={() => setZoom(null)}
    >
      <button
        type="button"
        className="zoomClose"
        onClick={() => setZoom(null)}
        aria-label="Close preview"
      >
        <Icon name="x" size={22} />
      </button>
      <img className="zoomImage" src={zoomSrc} alt="Full preview" onClick={(e) => e.stopPropagation()} />
      <button
        type="button"
        className="zoomExport"
        onClick={(e) => {
          e.stopPropagation();
          setExport(zoomSrc);
          setZoom(null);
        }}
      >
        Download…
      </button>
    </div>
  );
}