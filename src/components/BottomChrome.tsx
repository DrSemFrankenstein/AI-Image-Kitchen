import { useKitchen } from '../hooks/useKitchen';
import { Icon } from './Icon';
import { Spinner } from './Spinner';
import type { AppScreen } from '../types';

const NAV: { id: AppScreen; label: string; icon: 'images' | 'grid' | 'bookmark' }[] = [
  { id: 'mix', label: 'Mix', icon: 'images' },
  { id: 'browse', label: 'Browse', icon: 'grid' },
  { id: 'saved', label: 'Saved', icon: 'bookmark' },
];

export function BottomChrome() {
  const k = useKitchen();

  return (
    <footer className="chrome">
      {k.screen === 'mix' && (
        <div className="dock">
          <button
            type="button"
            className="dockBtn"
            disabled={k.randomLoading || k.mode !== 'combine'}
            onClick={() => void k.randomBoth()}
          >
            <Icon name="dice" size={18} />
            <span className="dockLabel">Random</span>
          </button>
          <button
            type="button"
            className="dockBtn primary"
            disabled={k.loading}
            onClick={() => void k.generate()}
          >
            {k.loading ? <Spinner size={18} /> : <Icon name="sparkles" size={18} />}
            <span className="dockLabel">{k.loading ? 'Generating…' : 'Generate'}</span>
          </button>
        </div>
      )}
      {k.screen === 'browse' && (
        <div className="dock">
          <button
            type="button"
            className="dockBtn"
            disabled={k.randomLoading}
            onClick={() => void k.randomBoth()}
          >
            <Icon name="dice" size={18} />
            <span className="dockLabel">Random pair</span>
          </button>
        </div>
      )}
      <nav className="nav" aria-label="Main">
        {NAV.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            className={k.screen === id ? 'on' : ''}
            onClick={() => k.setScreen(id)}
            aria-label={label}
            aria-current={k.screen === id ? 'page' : undefined}
          >
            <Icon name={icon} size={22} />
            <span className="navLabel">{label}</span>
          </button>
        ))}
      </nav>
    </footer>
  );
}