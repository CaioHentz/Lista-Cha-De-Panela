// Tipos compartilhados do domínio (espelhados no front em web/src/lib/types.ts)

export type GiftStatus = 'available' | 'reserved' | 'purchased';
export type ReservationState = 'reserved' | 'purchased' | 'cancelled' | 'expired';
export type MessageStatus = 'pending' | 'approved' | 'rejected';

export interface EventConfig {
  id: number;
  couple: string;
  event_date: string; // ISO yyyy-mm-dd
  event_time: string | null; // "HH:MM" ou null => placeholder
  venue_name: string | null;
  address: string | null;
  maps_url: string | null;
  hero_title: string | null;
  hero_text: string | null;
  invite_text: string | null;
  reservation_hours: number;
  reservation_expiry_enabled: 0 | 1;
  allow_companions: 0 | 1;
  max_companions: number;
  feature_rsvp: 0 | 1;
  feature_gifts: 0 | 1;
  feature_messages: 0 | 1;
  feature_gallery: 0 | 1;
  updated_at: string | null;
}

/** Presente como visto pelo público (nunca expõe quem reservou). */
export interface PublicGift {
  id: string;
  name: string;
  description: string | null;
  category: string;
  image_url: string | null;
  link: string | null;
  note: string | null;
  price: number | null;
  status: GiftStatus;
  sort_order: number;
}

/** Presente com dados sensíveis — somente admin. */
export interface AdminGift extends PublicGift {
  created_at: string;
  updated_at: string;
  reserved_by_name: string | null;
  reserved_by_phone: string | null;
  reserved_at: string | null;
  expires_at: string | null;
}

export interface Reservation {
  id: string;
  gift_id: string;
  guest_name: string;
  guest_phone: string | null;
  token: string;
  state: ReservationState;
  reserved_at: string;
  expires_at: string | null;
  purchased_at: string | null;
  cancelled_at: string | null;
}

export interface Guest {
  id: string;
  name: string;
  phone: string | null;
  attending: 0 | 1;
  companions: number;
  message: string | null;
  token: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  name: string;
  body: string;
  status: MessageStatus;
  created_at: string;
}

export interface Photo {
  id: string;
  url: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
}
