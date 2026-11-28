import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { ImageUpload } from './ImageUpload';
import { formatDateTime, formatPrice } from '../lib/format';
import type { AdminGift } from '../lib/types';

type Draft = Partial<AdminGift> & { name?: string; category?: string };

const STATUS_LABEL: Record<string, string> = {
  available: 'Disponível',
  reserved: 'Reservado',
  purchased: 'Comprado',
};

export function GiftsManager() {
  const toast = useToast();
  const [gifts, setGifts] = useState<AdminGift[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [filter, setFilter] = useState('');
  const [catFilter, setCatFilter] = useState('Todas');

  async function load() {
    setLoading(true);
    const { gifts } = await api.get<{ gifts: AdminGift[] }>('/api/admin/gifts');
    setGifts(gifts);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  const categories = useMemo(
    () => [...new Set(gifts.map((g) => g.category))].sort(),
    [gifts],
  );

  const filtered = gifts.filter((g) => {
    if (catFilter !== 'Todas' && g.category !== catFilter) return false;
    if (filter && !g.name.toLowerCase().includes(filter.toLowerCase())) return false;
    return true;
  });

  async function save(draft: Draft) {
    if (!draft.name?.trim() || !draft.category?.trim()) {
      toast('Nome e categoria são obrigatórios.', 'error');
      return;
    }
    const body = {
      name: draft.name,
      description: draft.description ?? null,
      category: draft.category,
      image_url: draft.image_url ?? null,
      link: draft.link ?? null,
      note: draft.note ?? null,
      price: draft.price ?? null,
      status: draft.status,
    };
    try {
      if (draft.id) {
        await api.put(`/api/admin/gifts/${draft.id}`, body);
        toast('Presente atualizado.', 'success');
      } else {
        await api.post('/api/admin/gifts', body);
        toast('Presente criado.', 'success');
      }
      setEditing(null);
      load();
    } catch {
      toast('Erro ao salvar.', 'error');
    }
  }

  async function remove(g: AdminGift) {
    if (!confirm(`Excluir "${g.name}"? Esta ação não pode ser desfeita.`)) return;
    await api.del(`/api/admin/gifts/${g.id}`);
    toast('Presente excluído.', 'info');
    load();
  }

  async function release(g: AdminGift) {
    if (!confirm(`Liberar a reserva de "${g.name}"? Ele voltará a ficar disponível.`)) return;
    await api.post(`/api/admin/gifts/${g.id}/release`);
    toast('Reserva liberada.', 'success');
    load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-forest">
          Presentes <span className="text-forest/40">({gifts.length})</span>
        </h2>
        <button className="btn-primary" onClick={() => setEditing({ status: 'available' })}>
          + Novo presente
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="input max-w-xs"
          placeholder="Buscar por nome…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <select className="input max-w-[200px]" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option>Todas</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="mt-8 text-forest/50">Carregando…</p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl ring-1 ring-sage/15">
          <table className="w-full text-left text-sm">
            <thead className="bg-sage/10 text-forest/70">
              <tr>
                <th className="px-4 py-3">Presente</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Valor</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Reservado por</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((g) => (
                <tr key={g.id} className="border-t border-sage/10 bg-white align-middle">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-sage/10">
                        {g.image_url && (
                          <img src={g.image_url} alt="" className="h-full w-full object-cover" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-forest">{g.name}</p>
                        {g.link && (
                          <a href={g.link} target="_blank" rel="noreferrer" className="text-xs text-sage hover:underline">
                            link de compra ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-forest/70">{g.category}</td>
                  <td className="px-4 py-3 text-forest/70">{formatPrice(g.price) ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={[
                        'rounded-full px-2.5 py-1 text-xs font-medium',
                        g.status === 'available'
                          ? 'bg-sage/20 text-forest'
                          : g.status === 'reserved'
                            ? 'bg-terracotta/15 text-terracotta'
                            : 'bg-forest/10 text-forest',
                      ].join(' ')}
                    >
                      {STATUS_LABEL[g.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-forest/70">
                    {g.reserved_by_name ? (
                      <div>
                        <p className="font-medium text-forest">{g.reserved_by_name}</p>
                        {g.reserved_by_phone && (
                          <p className="text-xs text-forest/50">{g.reserved_by_phone}</p>
                        )}
                        <p className="text-xs text-forest/40">
                          {formatDateTime(g.reserved_at)}
                          {g.expires_at ? ` · expira ${formatDateTime(g.expires_at)}` : ''}
                        </p>
                      </div>
                    ) : (
                      <span className="text-forest/30">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {g.status !== 'available' && (
                        <button
                          onClick={() => release(g)}
                          className="rounded-lg px-2 py-1 text-xs text-sage hover:bg-sage/10"
                        >
                          Liberar
                        </button>
                      )}
                      <button
                        onClick={() => setEditing(g)}
                        className="rounded-lg px-2 py-1 text-xs text-forest hover:bg-sage/10"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => remove(g)}
                        className="rounded-lg px-2 py-1 text-xs text-terracotta hover:bg-terracotta/10"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="bg-white px-4 py-8 text-center text-forest/40">Nenhum presente.</p>
          )}
        </div>
      )}

      {editing && (
        <GiftEditor
          draft={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function GiftEditor({
  draft,
  categories,
  onClose,
  onSave,
}: {
  draft: Draft;
  categories: string[];
  onClose: () => void;
  onSave: (d: Draft) => void;
}) {
  const [d, setD] = useState<Draft>(draft);
  const set = (patch: Partial<Draft>) => setD((prev) => ({ ...prev, ...patch }));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-forest/40 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-cream p-6 shadow-soft sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-2xl text-forest">
          {d.id ? 'Editar presente' : 'Novo presente'}
        </h3>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label">Imagem</label>
            <ImageUpload value={d.image_url ?? null} onChange={(url) => set({ image_url: url })} />
          </div>
          <div>
            <label className="label">Nome *</label>
            <input className="input" value={d.name ?? ''} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div>
            <label className="label">Categoria *</label>
            <input
              className="input"
              list="cat-list"
              value={d.category ?? ''}
              onChange={(e) => set({ category: e.target.value })}
            />
            <datalist id="cat-list">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="label">Descrição</label>
            <textarea
              className="input min-h-[70px] resize-none"
              value={d.description ?? ''}
              onChange={(e) => set({ description: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Link de compra</label>
            <input className="input" value={d.link ?? ''} onChange={(e) => set({ link: e.target.value })} placeholder="https://…" />
          </div>
          <div>
            <label className="label">Observação (ex.: tamanho, cor)</label>
            <input className="input" value={d.note ?? ''} onChange={(e) => set({ note: e.target.value })} />
          </div>
          <div>
            <label className="label">Valor (R$)</label>
            <input
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={d.price ?? ''}
              onChange={(e) => set({ price: e.target.value === '' ? null : Number(e.target.value) })}
              placeholder="Ex.: 199.90"
            />
          </div>
          <div>
            <label className="label">Status</label>
            <select className="input" value={d.status ?? 'available'} onChange={(e) => set({ status: e.target.value as AdminGift['status'] })}>
              <option value="available">Disponível</option>
              <option value="reserved">Reservado</option>
              <option value="purchased">Comprado</option>
            </select>
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          <button className="btn-ghost flex-1" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-primary flex-1" onClick={() => onSave(d)}>
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
