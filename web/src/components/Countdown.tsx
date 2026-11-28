import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { eventDate } from '../lib/format';
import { Reveal } from './Reveal';

function diff(target: Date) {
  const ms = target.getTime() - Date.now();
  const clamped = Math.max(0, ms);
  return {
    done: ms <= 0,
    days: Math.floor(clamped / 86400000),
    hours: Math.floor((clamped % 86400000) / 3600000),
    minutes: Math.floor((clamped % 3600000) / 60000),
    seconds: Math.floor((clamped % 60000) / 1000),
  };
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-20 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-sage/15 sm:h-28 sm:w-24">
        <motion.span
          key={value}
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="font-display text-3xl text-forest sm:text-5xl"
        >
          {String(value).padStart(2, '0')}
        </motion.span>
      </div>
      <span className="mt-3 text-xs uppercase tracking-widest2 text-sage sm:text-sm">
        {label}
      </span>
    </div>
  );
}

export function Countdown({
  dateIso,
  time,
}: {
  dateIso: string;
  time: string | null;
}) {
  const target = eventDate(dateIso, time);
  const [t, setT] = useState(() => diff(target));

  useEffect(() => {
    const id = window.setInterval(() => setT(diff(target)), 1000);
    return () => window.clearInterval(id);
  }, [dateIso, time]);

  return (
    <section className="py-16 sm:py-20">
      <div className="section flex flex-col items-center text-center">
        <Reveal>
          <p className="eyebrow">Contagem regressiva</p>
        </Reveal>

        {t.done ? (
          <Reveal delay={0.1}>
            <h2 className="mt-5 max-w-xl font-display text-3xl text-forest sm:text-4xl">
              Chegou o grande dia! 🍃 <br />
              Que a nossa festa seja repleta de amor e alegria.
            </h2>
          </Reveal>
        ) : (
          <>
            <Reveal delay={0.1}>
              <h2 className="mt-4 mb-9 font-display text-2xl text-forest/90 sm:text-3xl">
                Faltam pouquinho para celebrarmos juntos
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="flex items-start gap-3 sm:gap-5">
                <Unit value={t.days} label="Dias" />
                <Unit value={t.hours} label="Horas" />
                <Unit value={t.minutes} label="Min" />
                <Unit value={t.seconds} label="Seg" />
              </div>
            </Reveal>
          </>
        )}
      </div>
    </section>
  );
}
