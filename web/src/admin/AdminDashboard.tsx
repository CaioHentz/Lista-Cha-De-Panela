import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { DashboardStats } from '../lib/types';
import type { Tab } from './AdminShell';

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number | string;
  accent?: string;
}) {
  return (
    <div className="card p-5">
      <p className="text-3xl font-semibold" style={{ color: accent ?? '#6D3914' }}>
        {value}
      </p>
      <p className="mt-1 text-sm text-forest/60">{label}</p>
    </div>
  );
}

export function AdminDashboard({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api.get<DashboardStats>('/api/admin/dashboard').then(setStats).catch(() => {});
  }, []);

  if (!stats) return <p className="text-forest/50">Carregando painel…</p>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl text-forest">Confirmações de presença</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Respostas recebidas" value={stats.guests.responses} />
          <Stat label="Vão comparecer" value={stats.guests.attending} accent="#A08A6A" />
          <Stat label="Não poderão ir" value={stats.guests.declined} accent="#C0825A" />
          <Stat label="Total de pessoas" value={stats.guests.people} accent="#6D3914" />
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl text-forest">Lista de presentes</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Cadastrados" value={stats.gifts.total} />
          <Stat label="Disponíveis" value={stats.gifts.available} accent="#A08A6A" />
          <Stat label="Reservados" value={stats.gifts.reserved} accent="#C0825A" />
          <Stat label="Já comprados" value={stats.gifts.purchased} accent="#6D3914" />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Reservas expiradas" value={stats.reservationsExpired} />
          <Stat label="Mensagens pendentes" value={stats.messagesPending} accent="#C0825A" />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button className="btn-primary" onClick={() => onNavigate('gifts')}>
          Gerenciar presentes
        </button>
        <button className="btn-ghost" onClick={() => onNavigate('guests')}>
          Ver convidados
        </button>
        {stats.messagesPending > 0 && (
          <button className="btn-terracotta" onClick={() => onNavigate('messages')}>
            Aprovar {stats.messagesPending} mensagem(ns)
          </button>
        )}
      </div>
    </div>
  );
}
