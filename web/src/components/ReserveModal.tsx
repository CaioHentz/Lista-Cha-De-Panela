import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api, ApiError } from '../lib/api';
import { useToast } from '../lib/toast';
import {
  clearReservationToken,
  getReservationToken,
  saveReservationToken,
} from '../lib/reservations';
import type { EventConfig, PublicGift } from '../lib/types';

type Mode = 'reserve' | 'manage';

export function ReserveModal({
  gift,
  mode,
  event,
  onClose,
  onGiftChange,
}: {
  gift: PublicGift;
  mode: Mode;
  event: EventConfig;
  onClose: () => void;
  onGiftChange: (g: PublicGift) => void;
}) {
  const toast = useToast();
  const [step, setStep] = useState<'form' | 'success'>(
    mode === 'manage' ? 'success' : 'form',
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const token = getReservationToken(gift.id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const expiryText =
    event.reservation_expiry_enabled && event.reservation_hours > 0
      ? `Sua reserva fica garantida por ${event.reservation_hours} horas. Se não confirmar a compra nesse prazo, o presente volta a ficar disponível.`
      : null;

  async function submitReserve(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !agree) return;
    setBusy(true);
    try {
      const res = await api.post<{ ok: true; token: string; gift: PublicGift }>(
        `/api/gifts/${gift.id}/reserve`,
        { name: name.trim(), phone: phone.trim() || undefined },
      );
      saveReservationToken(gift.id, res.token);
      onGiftChange(res.gift);
      setStep('success');
      toast('Presente reservado com carinho! ❤️', 'success');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const g = (err.data as { gift?: PublicGift })?.gift;
        if (g) onGiftChange(g);
        toast('Ah não! Alguém reservou esse presente antes. 💛', 'error');
        onClose();
      } else {
        toast('Não foi possível reservar agora. Tente novamente.', 'error');
      }
    } finally {
      setBusy(false);
    }
  }

  async function markPurchased() {
    if (!token) return;
    setBusy(true);
    try {
      const res = await api.post<{ ok: true; gift: PublicGift }>(
        `/api/reservations/${token}/purchase`,
      );
      onGiftChange(res.gift);
      toast('Obrigado! Compra confirmada. 🎁', 'success');
      onClose();
    } catch {
      toast('Não foi possível confirmar agora.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function cancelReservation() {
    if (!token) return;
    if (!confirm('Tem certeza que deseja cancelar esta reserva?')) return;
    setBusy(true);
    try {
      const res = await api.post<{ ok: true; gift: PublicGift }>(
        `/api/reservations/${token}/cancel`,
      );
      clearReservationToken(gift.id);
      onGiftChange(res.gift);
      toast('Reserva cancelada. O presente está disponível novamente.', 'info');
      onClose();
    } catch {
      toast('Não foi possível cancelar agora.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[80] flex items-end justify-center bg-forest/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-cream shadow-soft sm:rounded-3xl"
          initial={{ y: 60, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-sage/15 px-6 py-4">
            <p className="eyebrow">{gift.category}</p>
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full text-forest/60 hover:bg-sage/10"
              aria-label="Fechar"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="px-6 py-7">
            <h3 className="font-display text-2xl text-forest">{gift.name}</h3>

            {step === 'form' ? (
              <form onSubmit={submitReserve} className="mt-5 space-y-4">
                <p className="text-sm text-forest/70">
                  Preencha seus dados para reservar este presente. Assim evitamos que
                  duas pessoas presenteiem o mesmo item. 💛
                </p>
                <div>
                  <label className="label" htmlFor="rv-name">
                    Seu nome *
                  </label>
                  <input
                    id="rv-name"
                    className="input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={120}
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="label" htmlFor="rv-phone">
                    WhatsApp (opcional)
                  </label>
                  <input
                    id="rv-phone"
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(51) 99999-9999"
                    inputMode="tel"
                    maxLength={30}
                  />
                </div>
                <label className="flex items-start gap-3 text-sm text-forest/75">
                  <input
                    type="checkbox"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-sage/40 text-forest focus:ring-sage"
                  />
                  <span>Confirmo que desejo reservar este presente.</span>
                </label>
                {expiryText && (
                  <p className="rounded-xl bg-sage/10 px-4 py-3 text-xs text-forest/70">
                    ⏳ {expiryText}
                  </p>
                )}
                <button
                  type="submit"
                  className="btn-primary w-full"
                  disabled={busy || !name.trim() || !agree}
                >
                  {busy ? 'Reservando…' : 'Confirmar reserva'}
                </button>
              </form>
            ) : (
              <div className="mt-5">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12, delay: 0.05 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-forest text-cream"
                >
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </motion.div>
                <p className="mt-5 text-center font-serif text-lg text-forest/85">
                  Que carinho! Esse presente agora está reservado por você.
                </p>
                {expiryText && (
                  <p className="mt-3 rounded-xl bg-sage/10 px-4 py-3 text-center text-xs text-forest/70">
                    ⏳ {expiryText}
                  </p>
                )}

                <div className="mt-6 space-y-3">
                  {gift.link ? (
                    <a
                      href={gift.link}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-terracotta w-full"
                    >
                      Comprar presente ↗
                    </a>
                  ) : (
                    <p className="rounded-xl bg-cream px-4 py-3 text-center text-xs text-forest/60 ring-1 ring-sage/20">
                      O link de compra deste item ainda será disponibilizado. Você pode
                      escolher onde comprar. 💛
                    </p>
                  )}
                  <button
                    className="btn-primary w-full"
                    onClick={markPurchased}
                    disabled={busy}
                  >
                    Já comprei!
                  </button>
                  <button
                    className="w-full py-2 text-sm text-forest/50 underline-offset-4 hover:underline"
                    onClick={cancelReservation}
                    disabled={busy}
                  >
                    Desistir e liberar o presente
                  </button>
                </div>
                <p className="mt-4 text-center text-[11px] text-forest/45">
                  O site não processa pagamentos — a compra acontece direto na loja.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
