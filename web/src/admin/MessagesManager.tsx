import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { formatDateTime } from '../lib/format';
import type { AdminMessage } from '../lib/types';

const FILTERS: { id: AdminMessage['status'] | 'all'; label: string }[] = [
  { id: 'pending', label: 'Pendentes' },
  { id: 'approved', label: 'Aprovadas' },
  { id: 'rejected', label: 'Rejeitadas' },
  { id: 'all', label: 'Todas' },
];

export function MessagesManager() {
  const toast = useToast();
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [filter, setFilter] = useState<AdminMessage['status'] | 'all'>('pending');
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { messages } = await api.get<{ messages: AdminMessage[] }>('/api/admin/messages');
    setMessages(messages);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  const visible = messages.filter((m) => filter === 'all' || m.status === filter);

  async function act(m: AdminMessage, action: 'approve' | 'reject' | 'delete') {
    if (action === 'delete' && !confirm('Excluir esta mensagem?')) return;
    if (action === 'delete') await api.del(`/api/admin/messages/${m.id}`);
    else await api.post(`/api/admin/messages/${m.id}/${action}`);
    toast(
      action === 'approve' ? 'Mensagem aprovada e publicada.' : action === 'reject' ? 'Mensagem rejeitada.' : 'Mensagem excluída.',
      action === 'approve' ? 'success' : 'info',
    );
    load();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-forest">Mural de mensagens</h2>
      <div className="mt-4 flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={[
              'rounded-full px-4 py-2 text-sm font-medium transition',
              filter === f.id ? 'bg-forest text-cream' : 'text-forest/60 hover:bg-sage/10',
            ].join(' ')}
          >
            {f.label}
            {f.id === 'pending' && messages.some((m) => m.status === 'pending') && (
              <span className="ml-1.5 rounded-full bg-terracotta px-1.5 text-xs text-white">
                {messages.filter((m) => m.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-8 text-forest/50">Carregando…</p>
      ) : visible.length === 0 ? (
        <p className="mt-10 text-center text-forest/40">Nenhuma mensagem aqui.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {visible.map((m) => (
            <div key={m.id} className="card p-5">
              <div className="flex items-start justify-between">
                <p className="font-display text-lg text-forest">{m.name}</p>
                <span
                  className={[
                    'rounded-full px-2.5 py-1 text-xs',
                    m.status === 'pending'
                      ? 'bg-amber-100 text-amber-700'
                      : m.status === 'approved'
                        ? 'bg-sage/20 text-forest'
                        : 'bg-terracotta/15 text-terracotta',
                  ].join(' ')}
                >
                  {m.status === 'pending' ? 'Pendente' : m.status === 'approved' ? 'Aprovada' : 'Rejeitada'}
                </span>
              </div>
              <p className="mt-2 font-serif italic text-forest/80">“{m.body}”</p>
              <p className="mt-2 text-xs text-forest/40">{formatDateTime(m.created_at)}</p>
              <div className="mt-4 flex gap-2">
                {m.status !== 'approved' && (
                  <button className="btn-primary px-4 py-2 text-sm" onClick={() => act(m, 'approve')}>
                    Aprovar
                  </button>
                )}
                {m.status !== 'rejected' && (
                  <button className="btn-ghost px-4 py-2 text-sm" onClick={() => act(m, 'reject')}>
                    Rejeitar
                  </button>
                )}
                <button
                  className="ml-auto rounded-lg px-3 py-2 text-sm text-terracotta hover:bg-terracotta/10"
                  onClick={() => act(m, 'delete')}
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
