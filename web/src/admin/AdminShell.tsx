import { useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { AdminDashboard } from './AdminDashboard';
import { GiftsManager } from './GiftsManager';
import { GuestsManager } from './GuestsManager';
import { MessagesManager } from './MessagesManager';
import { PhotosManager } from './PhotosManager';
import { SettingsPanel } from './SettingsPanel';

type Tab = 'dashboard' | 'gifts' | 'guests' | 'messages' | 'photos' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Painel', icon: '◧' },
  { id: 'gifts', label: 'Presentes', icon: '🎁' },
  { id: 'guests', label: 'Convidados', icon: '✍' },
  { id: 'messages', label: 'Mensagens', icon: '✉' },
  { id: 'photos', label: 'Galeria', icon: '❏' },
  { id: 'settings', label: 'Configurações', icon: '⚙' },
];

export function AdminShell({ onLogout }: { onLogout: () => void }) {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('dashboard');

  async function logout() {
    await api.post('/api/admin/logout').catch(() => {});
    toast('Sessão encerrada.', 'info');
    onLogout();
  }

  return (
    <div className="min-h-screen bg-cream text-forest">
      <header className="sticky top-0 z-30 border-b border-sage/20 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-sm text-cream">
              CB
            </span>
            <div>
              <p className="font-display text-lg leading-none text-forest">Painel do Casal</p>
              <p className="text-xs text-forest/50">Caio &amp; Bruna</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" rel="noreferrer" className="text-sm text-forest/60 hover:text-forest">
              Ver site ↗
            </a>
            <button onClick={logout} className="btn-ghost px-4 py-2 text-sm">
              Sair
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 pb-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={[
                'whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition',
                tab === t.id ? 'bg-forest text-cream' : 'text-forest/60 hover:bg-sage/10',
              ].join(' ')}
            >
              <span className="mr-1.5">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {tab === 'dashboard' && <AdminDashboard onNavigate={setTab} />}
        {tab === 'gifts' && <GiftsManager />}
        {tab === 'guests' && <GuestsManager />}
        {tab === 'messages' && <MessagesManager />}
        {tab === 'photos' && <PhotosManager />}
        {tab === 'settings' && <SettingsPanel />}
      </main>
    </div>
  );
}

export type { Tab };
