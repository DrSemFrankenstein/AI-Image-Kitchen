import { useKitchen } from '../hooks/useKitchen';

export function SavedView() {
  const k = useKitchen();

  return (
    <section className="view savedView" aria-label="Saved">
      {!k.results.length ? (
        <p className="hintLine">Generations are stored on this device.</p>
      ) : (
        <>
          <p className="hintLine">
            Tap to preview. To reuse in a mix, pick Browse → Saved as source.
          </p>
          <div className="grid">
            {k.results.map((src, i) => (
              <button
                key={`${i}-${src.slice(0, 24)}`}
                type="button"
                className="tile"
                onClick={() => k.selectResult(src)}
              >
                <img src={src} alt={`Saved ${i + 1}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}