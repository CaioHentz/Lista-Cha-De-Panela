import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { ImageUpload } from './ImageUpload';
import type { Photo } from '../lib/types';

export function PhotosManager() {
  const toast = useToast();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [caption, setCaption] = useState('');
  const [pending, setPending] = useState<string | null>(null);

  async function load() {
    const { photos } = await api.get<{ photos: Photo[] }>('/api/photos');
    setPhotos(photos);
  }
  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!pending) return;
    await api.post('/api/admin/photos', { url: pending, caption: caption || undefined });
    toast('Foto adicionada à galeria.', 'success');
    setPending(null);
    setCaption('');
    load();
  }

  async function remove(p: Photo) {
    if (!confirm('Remover esta foto da galeria?')) return;
    await api.del(`/api/admin/photos/${p.id}`);
    toast('Foto removida.', 'info');
    load();
  }

  async function move(p: Photo, dir: -1 | 1) {
    const idx = photos.findIndex((x) => x.id === p.id);
    const swap = photos[idx + dir];
    if (!swap) return;
    await Promise.all([
      api.put(`/api/admin/photos/${p.id}`, { sort_order: swap.sort_order }),
      api.put(`/api/admin/photos/${swap.id}`, { sort_order: p.sort_order }),
    ]);
    load();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-forest">Galeria de fotos</h2>
      <p className="mt-1 text-sm text-forest/60">
        Adicione, remova e reorganize as fotos do casal exibidas no site.
      </p>

      <div className="card mt-5 space-y-4 p-6">
        <p className="font-medium text-forest">Adicionar nova foto</p>
        <ImageUpload value={pending} onChange={setPending} />
        <input
          className="input"
          placeholder="Legenda (opcional)"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        <button className="btn-primary" onClick={add} disabled={!pending}>
          Adicionar à galeria
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((p, i) => (
          <div key={p.id} className="group relative overflow-hidden rounded-2xl ring-1 ring-sage/15">
            <img src={p.url} alt={p.caption ?? ''} className="aspect-square w-full object-cover" />
            <div className="absolute inset-0 flex flex-col justify-between bg-forest/0 p-2 opacity-0 transition group-hover:bg-forest/40 group-hover:opacity-100">
              <div className="flex justify-end">
                <button onClick={() => remove(p)} className="rounded-full bg-white/90 px-2 py-1 text-xs text-terracotta">
                  excluir
                </button>
              </div>
              <div className="flex justify-between">
                <button onClick={() => move(p, -1)} disabled={i === 0} className="rounded-full bg-white/90 px-2 py-1 text-xs text-forest disabled:opacity-30">
                  ←
                </button>
                <button onClick={() => move(p, 1)} disabled={i === photos.length - 1} className="rounded-full bg-white/90 px-2 py-1 text-xs text-forest disabled:opacity-30">
                  →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {photos.length === 0 && <p className="mt-8 text-center text-forest/40">Nenhuma foto ainda.</p>}
    </div>
  );
}
