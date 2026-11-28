const TZ = 'America/Sao_Paulo';

const WEEKDAYS = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];
const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

/** Data do evento (yyyy-mm-dd) + horário (HH:MM) -> Date no fuso America/Sao_Paulo. */
export function eventDate(dateIso: string, time: string | null): Date {
  const [y, m, d] = dateIso.split('-').map(Number);
  const [hh, mm] = (time ?? '00:00').split(':').map(Number);
  // America/Sao_Paulo = UTC-3 (sem horário de verão desde 2019).
  return new Date(Date.UTC(y, m - 1, d, (hh ?? 0) + 3, mm ?? 0, 0));
}

/** "31 de janeiro de 2027" */
export function formatLongDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  return `${d} de ${MONTHS[m - 1]} de ${y}`;
}

/** "Domingo" */
export function formatWeekday(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12));
  return WEEKDAYS[dt.getUTCDay()];
}

/** "31/01/2027" */
export function formatShortDate(dateIso: string): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

/** ISO timestamp -> "31/01/2027 14:30" no fuso America/Sao_Paulo */
export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
}

export function formatDateOnly(iso: string | null): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(iso));
}

/** 199.9 -> "R$ 199,90" */
export function formatPrice(value: number | null | undefined): string | null {
  if (value == null || Number.isNaN(value)) return null;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}
