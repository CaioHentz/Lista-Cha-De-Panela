import { useRef, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';

export function ImageUpload({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File) {
    setBusy(true);
    try {
      const res = await api.upload(file);
      onChange(res.url);
    } catch (err) {
      toast((err as Error).message ?? 'Falha no upload.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sage/10 ring-1 ring-sage/20">
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-sage">
            sem foto
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
        <button
          type="button"
          className="btn-ghost px-4 py-2 text-sm"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          {busy ? 'Enviando…' : value ? 'Trocar imagem' : 'Enviar imagem'}
        </button>
        {value && (
          <button
            type="button"
            className="text-xs text-terracotta hover:underline"
            onClick={() => onChange(null)}
          >
            Remover
          </button>
        )}
      </div>
    </div>
  );
}
