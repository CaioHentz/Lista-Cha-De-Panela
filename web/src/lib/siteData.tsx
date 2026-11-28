import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api } from './api';
import type { EventConfig, PublicGift, PublicMessage, Photo } from './types';

interface SiteData {
  loading: boolean;
  event: EventConfig | null;
  gifts: PublicGift[];
  categories: string[];
  messages: PublicMessage[];
  photos: Photo[];
  reloadGifts: () => Promise<void>;
  reloadMessages: () => Promise<void>;
  applyGift: (gift: PublicGift) => void;
}

const Ctx = createContext<SiteData | null>(null);

// Intervalo de atualização automática da lista de presentes (ms)
const POLL_MS = 20_000;

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<EventConfig | null>(null);
  const [gifts, setGifts] = useState<PublicGift[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [messages, setMessages] = useState<PublicMessage[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);

  const reloadGifts = useCallback(async () => {
    const { gifts, categories } = await api.get<{
      gifts: PublicGift[];
      categories: string[];
    }>('/api/gifts');
    setGifts(gifts);
    setCategories(categories);
  }, []);

  const reloadMessages = useCallback(async () => {
    const { messages } = await api.get<{ messages: PublicMessage[] }>('/api/messages');
    setMessages(messages);
  }, []);

  const applyGift = useCallback((gift: PublicGift) => {
    setGifts((prev) => prev.map((g) => (g.id === gift.id ? gift : g)));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [{ event }, , , { photos }] = await Promise.all([
          api.get<{ event: EventConfig }>('/api/event'),
          reloadGifts(),
          reloadMessages(),
          api.get<{ photos: Photo[] }>('/api/photos'),
        ]);
        setEvent(event);
        setPhotos(photos);
      } finally {
        setLoading(false);
      }
    })();
  }, [reloadGifts, reloadMessages]);

  // Atualização automática (polling) — substitui o WebSocket na arquitetura serverless.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') reloadGifts().catch(() => {});
    };
    const timer = window.setInterval(tick, POLL_MS);
    const onFocus = () => reloadGifts().catch(() => {});
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [reloadGifts]);

  const value = useMemo<SiteData>(
    () => ({
      loading,
      event,
      gifts,
      categories,
      messages,
      photos,
      reloadGifts,
      reloadMessages,
      applyGift,
    }),
    [loading, event, gifts, categories, messages, photos, reloadGifts, reloadMessages, applyGift],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteData(): SiteData {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSiteData deve ser usado dentro de SiteDataProvider');
  return ctx;
}
