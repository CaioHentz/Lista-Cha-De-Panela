import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import type { EventConfig } from '../lib/types';

function Toggle({
  label,
  desc,
  value,
  onChange,
}: {
  label: string;
  desc?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 border-b border-sage/10 py-3">
      <span>
        <span className="font-medium text-forest">{label}</span>
        {desc && <span className="block text-xs text-forest/50">{desc}</span>}
      </span>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={[
          'relative h-6 w-11 shrink-0 rounded-full transition',
          value ? 'bg-forest' : 'bg-sage/30',
        ].join(' ')}
      >
        <span
          className={[
            'absolute top-0.5 h-5 w-5 rounded-full bg-white transition',
            value ? 'left-[22px]' : 'left-0.5',
          ].join(' ')}
        />
      </button>
    </label>
  );
}

export function SettingsPanel() {
  const toast = useToast();
  const [cfg, setCfg] = useState<EventConfig | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get<{ event: EventConfig }>('/api/event').then((r) => setCfg(r.event));
  }, []);

  if (!cfg) return <p className="text-forest/50">Carregando…</p>;

  const set = (patch: Partial<EventConfig>) => setCfg({ ...cfg, ...patch });

  async function save() {
    if (!cfg) return;
    setBusy(true);
    try {
      await api.put('/api/admin/event', {
        couple: cfg.couple,
        event_date: cfg.event_date,
        event_time: cfg.event_time || null,
        venue_name: cfg.venue_name,
        address: cfg.address,
        maps_url: cfg.maps_url,
        hero_title: cfg.hero_title,
        hero_text: cfg.hero_text,
        invite_text: cfg.invite_text,
        reservation_hours: cfg.reservation_hours,
        reservation_expiry_enabled: cfg.reservation_expiry_enabled,
        allow_companions: cfg.allow_companions,
        max_companions: cfg.max_companions,
        feature_rsvp: cfg.feature_rsvp,
        feature_gifts: cfg.feature_gifts,
        feature_messages: cfg.feature_messages,
        feature_gallery: cfg.feature_gallery,
      });
      toast('Configurações salvas.', 'success');
    } catch {
      toast('Erro ao salvar.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h2 className="font-display text-2xl text-forest">Informações do evento</h2>
        <div className="card mt-4 space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Casal</label>
              <input className="input" value={cfg.couple} onChange={(e) => set({ couple: e.target.value })} />
            </div>
            <div>
              <label className="label">Data (AAAA-MM-DD)</label>
              <input className="input" type="date" value={cfg.event_date} onChange={(e) => set({ event_date: e.target.value })} />
            </div>
            <div>
              <label className="label">Horário (deixe vazio p/ "a confirmar")</label>
              <input className="input" type="time" value={cfg.event_time ?? ''} onChange={(e) => set({ event_time: e.target.value })} />
            </div>
            <div>
              <label className="label">Local</label>
              <input className="input" value={cfg.venue_name ?? ''} onChange={(e) => set({ venue_name: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Endereço</label>
            <input className="input" value={cfg.address ?? ''} onChange={(e) => set({ address: e.target.value })} />
          </div>
          <div>
            <label className="label">Link do Google Maps (opcional)</label>
            <input className="input" value={cfg.maps_url ?? ''} onChange={(e) => set({ maps_url: e.target.value })} />
          </div>
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl text-forest">Textos do convite</h2>
        <div className="card mt-4 space-y-4 p-6">
          <div>
            <label className="label">Frase do envelope</label>
            <textarea className="input min-h-[60px] resize-none" value={cfg.invite_text ?? ''} onChange={(e) => set({ invite_text: e.target.value })} />
          </div>
          <div>
            <label className="label">Título do hero</label>
            <input className="input" value={cfg.hero_title ?? ''} onChange={(e) => set({ hero_title: e.target.value })} />
          </div>
          <div>
            <label className="label">Texto do hero</label>
            <textarea className="input min-h-[80px] resize-none" value={cfg.hero_text ?? ''} onChange={(e) => set({ hero_text: e.target.value })} />
          </div>
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl text-forest">Reservas de presentes</h2>
        <div className="card mt-4 space-y-4 p-6">
          <Toggle
            label="Expiração automática de reservas"
            desc="Libera presentes reservados que não forem confirmados no prazo."
            value={cfg.reservation_expiry_enabled === 1}
            onChange={(v) => set({ reservation_expiry_enabled: v ? 1 : 0 })}
          />
          <div>
            <label className="label">Prazo da reserva (horas)</label>
            <input
              type="number"
              min={1}
              className="input max-w-[140px]"
              value={cfg.reservation_hours}
              onChange={(e) => set({ reservation_hours: Number(e.target.value) })}
              disabled={cfg.reservation_expiry_enabled !== 1}
            />
          </div>
          <Toggle
            label="Permitir acompanhantes no RSVP"
            value={cfg.allow_companions === 1}
            onChange={(v) => set({ allow_companions: v ? 1 : 0 })}
          />
          <div>
            <label className="label">Máximo de acompanhantes</label>
            <input
              type="number"
              min={0}
              className="input max-w-[140px]"
              value={cfg.max_companions}
              onChange={(e) => set({ max_companions: Number(e.target.value) })}
              disabled={cfg.allow_companions !== 1}
            />
          </div>
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl text-forest">Seções do site</h2>
        <div className="card mt-4 px-6 py-2">
          <Toggle label="Lista de presentes" value={cfg.feature_gifts === 1} onChange={(v) => set({ feature_gifts: v ? 1 : 0 })} />
          <Toggle label="Confirmação de presença (RSVP)" value={cfg.feature_rsvp === 1} onChange={(v) => set({ feature_rsvp: v ? 1 : 0 })} />
          <Toggle label="Mural de mensagens" value={cfg.feature_messages === 1} onChange={(v) => set({ feature_messages: v ? 1 : 0 })} />
          <Toggle label="Galeria de fotos" value={cfg.feature_gallery === 1} onChange={(v) => set({ feature_gallery: v ? 1 : 0 })} />
        </div>
      </div>

      <div className="sticky bottom-4 flex justify-end">
        <button className="btn-primary shadow-soft" onClick={save} disabled={busy}>
          {busy ? 'Salvando…' : 'Salvar configurações'}
        </button>
      </div>
    </div>
  );
}
