import { z } from 'zod';

// Saneia e aceita string | null | undefined, devolvendo string|null.
const optionalString = (max: number) =>
  z.preprocess(
    (v) => {
      if (v === undefined || v === null) return null;
      const s = String(v).replace(/[\u0000-\u001F\u007F]/g, '').trim();
      return s === '' ? null : s;
    },
    z.string().max(max).nullable(),
  );

// Campo de texto obrigatório (saneado).
const cleanString = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, '').trim() : v),
    z.string().min(1).max(max),
  );

const phoneSchema = z.preprocess(
  (v) => {
    if (v === undefined || v === null) return null;
    const s = String(v).replace(/[^\d+()\-\s]/g, '').trim();
    return s === '' ? null : s;
  },
  z.string().max(30).nullable(),
);

export const reserveSchema = z.object({
  name: cleanString(120),
  phone: phoneSchema,
});

export const rsvpSchema = z.object({
  name: cleanString(120),
  phone: phoneSchema,
  attending: z.boolean(),
  companions: z.number().int().min(0).max(20).optional().default(0),
  message: optionalString(500),
});

export const messageSchema = z.object({
  name: cleanString(80),
  body: cleanString(500),
});

export const loginSchema = z.object({
  password: z.string().min(1).max(200),
});

export const giftUpsertSchema = z.object({
  name: cleanString(160),
  description: optionalString(600),
  category: cleanString(60),
  image_url: optionalString(500),
  link: optionalString(1000),
  note: optionalString(300),
  price: z.number().nonnegative().max(1_000_000).nullable().optional(),
  status: z.enum(['available', 'reserved', 'purchased']).optional(),
  sort_order: z.number().int().optional(),
});

export const eventUpdateSchema = z.object({
  couple: cleanString(120).optional(),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  event_time: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .nullable()
    .optional(),
  venue_name: optionalString(160).optional(),
  address: optionalString(400).optional(),
  maps_url: optionalString(600).optional(),
  hero_title: optionalString(200).optional(),
  hero_text: optionalString(800).optional(),
  invite_text: optionalString(800).optional(),
  reservation_hours: z.number().int().min(1).max(8760).optional(),
  reservation_expiry_enabled: z.union([z.literal(0), z.literal(1)]).optional(),
  allow_companions: z.union([z.literal(0), z.literal(1)]).optional(),
  max_companions: z.number().int().min(0).max(20).optional(),
  feature_rsvp: z.union([z.literal(0), z.literal(1)]).optional(),
  feature_gifts: z.union([z.literal(0), z.literal(1)]).optional(),
  feature_messages: z.union([z.literal(0), z.literal(1)]).optional(),
  feature_gallery: z.union([z.literal(0), z.literal(1)]).optional(),
});

export const photoSchema = z.object({
  url: cleanString(500),
  caption: optionalString(200),
});
