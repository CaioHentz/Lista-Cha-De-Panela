export type GiftStatus = 'available' | 'reserved' | 'purchased';
export type ReservationState = 'reserved' | 'purchased' | 'cancelled' | 'expired';
export type MessageStatus = 'pending' | 'approved' | 'rejected';

export interface EventConfig {
  id: number;
  couple: string;
  event_date: string;
  event_time: string | null;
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

export interface AdminGift extends PublicGift {
  created_at: string;
  updated_at: string;
  reserved_by_name: string | null;
  reserved_by_phone: string | null;
  reserved_at: string | null;
  expires_at: string | null;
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

export interface PublicMessage {
  id: string;
  name: string;
  body: string;
  created_at: string;
}

export interface AdminMessage extends PublicMessage {
  status: MessageStatus;
}

export interface Photo {
  id: string;
  url: string;
  caption: string | null;
  sort_order: number;
  created_at: string;
}

export interface DashboardStats {
  gifts: { total: number; available: number; reserved: number; purchased: number };
  guests: { responses: number; attending: number; declined: number; people: number };
  reservationsExpired: number;
  messagesPending: number;
}
