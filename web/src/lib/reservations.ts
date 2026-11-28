// Guarda, apenas neste dispositivo, os tokens seguros das reservas feitas pelo
// convidado, para que ele possa gerenciar/cancelar depois sem precisar de login.

const KEY = 'cha_reservations_v1';

type Store = Record<string, string>; // giftId -> token

function read(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

export function saveReservationToken(giftId: string, token: string) {
  const s = read();
  s[giftId] = token;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function getReservationToken(giftId: string): string | null {
  return read()[giftId] ?? null;
}

export function clearReservationToken(giftId: string) {
  const s = read();
  delete s[giftId];
  localStorage.setItem(KEY, JSON.stringify(s));
}

// Token do RSVP (para editar depois)
const RSVP_KEY = 'cha_rsvp_token_v1';
export function saveRsvpToken(token: string) {
  localStorage.setItem(RSVP_KEY, token);
}
export function getRsvpToken(): string | null {
  return localStorage.getItem(RSVP_KEY);
}
