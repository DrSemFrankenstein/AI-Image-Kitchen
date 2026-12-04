import { useState } from 'react';
import { BrowseView } from './components/BrowseView';
import { BottomChrome } from './components/BottomChrome';
import { MixView } from './components/MixView';
import { SavedView } from './components/SavedView';
import { ExportModal } from './components/ExportModal';
import { LegalConsentModal } from './components/LegalConsentModal';
import { LegalExitScreen } from './components/LegalExitScreen';
import { SettingsModal } from './components/SettingsModal';
import { ZoomModal } from './components/ZoomModal';
import { Icon } from './components/Icon';
import { useKitchen } from './hooks/useKitchen';
import { hasAcceptedLegal } from './lib/legal';

function AppShell() {
  const k = useKitchen();

  return (
    <div className="app">
      <header className="bar">
        <h1>Simon AI Image Kitchen</h1>
        <button
          type="button"
          className="barSettings"
          onClick={k.openSettings}
          aria-label="API keys and settings"
        >
          <Icon name="settings" size={20} />
        </button>
      </header>

      <main className="main">
        {k.screen === 'mix' && <MixView />}
        {k.screen === 'browse' && <BrowseView />}
        {k.screen === 'saved' && <SavedView />}
      </main>

      <BottomChrome />

      <SettingsModal />
      <ExportModal />
      <ZoomModal />
    </div>
  );
}

type LegalGate = 'accepted' | 'consent' | 'exited';

export default function App() {
  const [legalGate, setLegalGate] = useState<LegalGate>(() =>
    hasAcceptedLegal() ? 'accepted' : 'consent',
  );

  if (legalGate === 'consent') {
    return (
      <LegalConsentModal
        onAccepted={() => setLegalGate('accepted')}
        onExit={() => setLegalGate('exited')}
      />
    );
  }

  if (legalGate === 'exited') {
    return <LegalExitScreen onReview={() => setLegalGate('consent')} />;
  }

  return <AppShell />;
}