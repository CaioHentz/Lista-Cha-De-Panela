import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sprig } from './Decor';
import { formatShortDate } from '../lib/format';

export function Envelope({
  couple,
  dateIso,
  inviteText,
  onOpen,
}: {
  couple: string;
  dateIso: string;
  inviteText: string | null;
  onOpen: () => void;
}) {
  const [opening, setOpening] = useState(false);

  const initials = couple
    .split('&')
    .map((p) => p.trim()[0])
    .filter(Boolean)
    .join(' & ');

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(onOpen, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-cream px-6">
      {/* leve textura de fundo */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #6D3914 0.5px, transparent 1px), radial-gradient(circle at 80% 60%, #C0825A 0.5px, transparent 1px)',
          backgroundSize: '42px 42px, 60px 60px',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative flex flex-col items-center"
      >
        <p className="eyebrow mb-6 text-center">Você está convidado(a)</p>

        <button
          onClick={handleOpen}
          aria-label="Abrir convite"
          className="group relative outline-none"
        >
          {/* Envelope */}
          <motion.div
            animate={
              opening
                ? { y: -24, scale: 1.04, opacity: 0 }
                : { y: [0, -6, 0] }
            }
            transition={
              opening
                ? { duration: 1.1, ease: 'easeInOut' }
                : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
            }
            className="relative h-48 w-72 sm:h-56 sm:w-96"
          >
            {/* corpo */}
            <div className="absolute inset-0 rounded-md bg-white shadow-soft ring-1 ring-sage/25" />
            {/* dobras laterais */}
            <div
              className="absolute inset-0 rounded-md"
              style={{
                background:
                  'linear-gradient(135deg, transparent 49.6%, #F0E6D5 50%) , linear-gradient(-135deg, transparent 49.6%, #F0E6D5 50%)',
              }}
            />
            {/* flap superior */}
            <motion.div
              className="absolute inset-x-0 top-0 origin-top"
              style={{ transformStyle: 'preserve-3d' }}
              animate={{ rotateX: opening ? -170 : 0 }}
              transition={{ duration: 0.9, ease: 'easeInOut' }}
            >
              <svg viewBox="0 0 384 130" className="w-full">
                <polygon points="0,0 384,0 192,120" fill="#F2ECDF" stroke="#A08A6A" strokeOpacity="0.3" />
              </svg>
            </motion.div>

            {/* selo / monograma */}
            <div className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-forest text-cream shadow-soft sm:h-20 sm:w-20">
              <span className="font-display text-lg sm:text-xl">{initials}</span>
            </div>
          </motion.div>

          <Sprig className="mx-auto mt-6 h-8 w-28 text-sage transition-transform duration-500 group-hover:scale-110" />
        </button>

        <AnimatePresence>
          {!opening && (
            <motion.div
              exit={{ opacity: 0 }}
              className="mt-8 flex flex-col items-center"
            >
              {inviteText && (
                <p className="max-w-sm text-center font-serif text-lg text-forest/80">
                  {inviteText}
                </p>
              )}
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2.4, repeat: Infinity }}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3.5 text-sm font-medium tracking-wide text-cream"
                role="presentation"
              >
                Toque no envelope para abrir
              </motion.span>
              <p className="mt-4 font-display text-sm text-terracotta">
                {couple} · {formatShortDate(dateIso)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
