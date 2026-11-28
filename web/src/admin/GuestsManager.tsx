import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { formatDateTime } from '../lib/format';
import type { Guest } from '../lib/types';

export function GuestsManager() {
  const toast = useToast();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Guest | null>(null);

  async function load(query = '') {
    setLoading(true);
    const { guests } = await api.get<{ guests: Guest[] }>(
      `/api/admin/guests${query ? `?q=${encodeURIComponent(query)}` : ''}`,
    );
    setGuests(guests);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const id = setTimeout(() => load(q), 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const attending = guests.filter((g) => g.attending).length;
  const people = guests.reduce((s, g) => s + (g.attending ? 1 + g.companions : 0), 0);

  async function remove(g: Guest) {
    if (!confirm(`Remover a confirmação de "${g.name}"?`)) return;
    await api.del(`/api/admin/guests/${g.id}`);
    toast('Convidado removido.', 'info');
    load(q);
  }

  async function saveEdit(g: Guest) {
    await api.put(`/api/admin/guests/${g.id}`, {
      name: g.name,
      phone: g.phone,
      attending: g.attending === 1,
      companions: g.companions,
      message: g.message,
    });
    toast('Confirmação atualizada.', 'success');
    setEditing(null);
    load(q);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-forest">
          Convidados <span className="text-forest/40">({guests.length})</span>
        </h2>
        <a href="/api/admin/guests/export.csv" className="btn-ghost px-4 py-2 text-sm">
          ⬇ Exportar CSV
        </a>
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-sm text-forest/60">
        <span>
          <strong className="text-sage">{attending}</strong> confirmados
        </span>
        <span>
          <strong className="text-forest">{people}</strong> pessoas no total
        </span>
      </div>

      <input
        className="input mt-4 max-w-sm"
        placeholder="Buscar por nome ou telefone…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {loading ? (
        <p className="mt-8 text-forest/50">Carregando…</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-sage/15">
          <table className="w-full text-left text-sm">
            <thead className="bg-sage/10 text-forest/70">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Contato</th>
                <th className="px-4 py-3">Presença</th>
                <th className="px-4 py-3">Acomp.</th>
                <th className="px-4 py-3">Recado</th>
                <th className="px-4 py-3">Quando</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.id} className="border-t border-sage/10 bg-white">
                  <td className="px-4 py-3 font-medium text-forest">{g.name}</td>
                  <td className="px-4 py-3 text-forest/70">{g.phone || '—'}</td>
                  <td className="px-4 py-3">
                    {g.attending ? (
                      <span className="rounded-full bg-sage/20 px-2.5 py-1 text-xs text-forest">Vai</span>
                    ) : (
                      <span className="rounded-full bg-terracotta/15 px-2.5 py-1 text-xs text-terracotta">Não vai</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-forest/70">{g.companions}</td>
                  <td className="max-w-[200px] px-4 py-3 text-forest/60">
                    <span className="line-clamp-2">{g.message || '—'}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-forest/40">{formatDateTime(g.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setEditing(g)} className="rounded-lg px-2 py-1 text-xs text-forest hover:bg-sage/10">
                        Editar
                      </button>
                      <button onClick={() => remove(g)} className="rounded-lg px-2 py-1 text-xs text-terracotta hover:bg-terracotta/10">
                        Remover
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {guests.length === 0 && (
            <p className="bg-white px-4 py-8 text-center text-forest/40">Nenhuma confirmação ainda.</p>
          )}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest/40 p-6 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md rounded-3xl bg-cream p-6 shadow-soft" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-2xl text-forest">Editar convidado</h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Nome</label>
                <input className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Telefone</label>
                <input className="input" value={editing.phone ?? ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              </div>
              <div className="flex gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={editing.attending === 1}
                    onChange={(e) => setEditing({ ...editing, attending: e.target.checked ? 1 : 0 })}
                  />
                  Vai comparecer
                </label>
              </div>
              <div>
                <label className="label">Acompanhantes</label>
                <input
                  type="number"
                  min={0}
                  className="input"
                  value={editing.companions}
                  onChange={(e) => setEditing({ ...editing, companions: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="label">Recado</label>
                <textarea
                  className="input min-h-[70px] resize-none"
                  value={editing.message ?? ''}
                  onChange={(e) => setEditing({ ...editing, message: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-5 flex gap-3">
              <button className="btn-ghost flex-1" onClick={() => setEditing(null)}>
                Cancelar
              </button>
              <button className="btn-primary flex-1" onClick={() => saveEdit(editing)}>
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
