import { motion } from 'framer-motion';
import { LeafCorner, Sprig } from './Decor';
import { formatShortDate } from '../lib/format';
import type { EventConfig } from '../lib/types';

export function Hero({ event }: { event: EventConfig }) {
  const scrollTo = (sel: string) =>
    document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <section id="inicio" className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      <LeafCorner className="pointer-events-none absolute -left-10 top-20 h-56 w-56 text-sage/25 sm:h-80 sm:w-80" />
      <LeafCorner className="pointer-events-none absolute -right-10 bottom-0 h-56 w-56 -scale-x-100 text-terracotta/20 sm:h-80 sm:w-80" />

      <div className="section flex flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="eyebrow"
        >
          Chá de Panela
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="mt-4 font-display text-5xl leading-[1.05] text-forest sm:text-7xl lg:text-8xl"
        >
          {event.couple.split('&')[0].trim()}
          <span className="mx-3 text-terracotta">&amp;</span>
          {event.couple.split('&')[1]?.trim()}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <Sprig className="mx-auto mt-7 h-8 w-32 text-sage" />
        </motion.div>

        {event.hero_title && (
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35 }}
            className="mt-7 max-w-2xl font-serif text-2xl italic text-forest/85 sm:text-3xl"
          >
            {event.hero_title}
          </motion.h2>
        )}

        {event.hero_text && (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-5 max-w-xl text-sm leading-relaxed text-forest/70 sm:text-lg"
          >
            {event.hero_text}
          </motion.p>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-9 flex flex-col items-center gap-3 sm:flex-row"
        >
          {!!event.feature_rsvp && (
            <button className="btn-primary" onClick={() => scrollTo('#confirmar')}>
              Quero celebrar com vocês
            </button>
          )}
          {!!event.feature_gifts && (
            <button className="btn-ghost" onClick={() => scrollTo('#presentes')}>
              Ver lista de presentes
            </button>
          )}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-10 font-display text-lg tracking-wide text-terracotta"
        >
          {formatShortDate(event.event_date)}
        </motion.p>
      </div>
    </section>
  );
}
