import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GiftCard } from './GiftCard';
import { ReserveModal } from './ReserveModal';
import { Reveal } from './Reveal';
import { Divider } from './Decor';
import { useSiteData } from '../lib/siteData';
import type { EventConfig, PublicGift } from '../lib/types';

export function GiftGallery({ event }: { event: EventConfig }) {
  const { gifts, categories, applyGift } = useSiteData();
  const [activeCat, setActiveCat] = useState<string>('Todos');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [modal, setModal] = useState<{ gift: PublicGift; mode: 'reserve' | 'manage' } | null>(
    null,
  );

  const filtered = useMemo(() => {
    return gifts.filter((g) => {
      if (activeCat !== 'Todos' && g.category !== activeCat) return false;
      if (onlyAvailable && g.status !== 'available') return false;
      return true;
    });
  }, [gifts, activeCat, onlyAvailable]);

  const availableCount = gifts.filter((g) => g.status === 'available').length;

  return (
    <section id="presentes" className="py-20 sm:py-28">
      <div className="section">
        <Reveal className="text-center">
          <p className="eyebrow">Lista de presentes</p>
          <h2 className="mt-3 font-display text-4xl text-forest sm:text-5xl">
            Escolha como presentear
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-forest/70">
            Escolha um presente com carinho. Ao reservar, ele fica guardado só para você e
            some da lista dos outros convidados automaticamente. {availableCount}{' '}
            {availableCount === 1 ? 'item disponível' : 'itens disponíveis'}.
          </p>
          <Divider className="mt-6" />
        </Reveal>

        {/* Filtros */}
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-2">
            {['Todos', ...categories].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={[
                  'rounded-full px-4 py-2 text-sm font-medium transition',
                  activeCat === cat
                    ? 'bg-forest text-cream'
                    : 'bg-white text-forest/70 ring-1 ring-sage/25 hover:bg-sage/10',
                ].join(' ')}
              >
                {cat}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-forest/70">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-sage/40 text-forest focus:ring-sage"
            />
            Ver apenas presentes disponíveis
          </label>
        </div>

        {/* Grade */}
        <motion.div layout className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((gift) => (
              <GiftCard
                key={gift.id}
                gift={gift}
                onReserve={(g) => setModal({ gift: g, mode: 'reserve' })}
                onManage={(g) => setModal({ gift: g, mode: 'manage' })}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <p className="mt-16 text-center text-forest/50">
            Nenhum presente encontrado com esses filtros.
          </p>
        )}
      </div>

      {modal && (
        <ReserveModal
          gift={gifts.find((g) => g.id === modal.gift.id) ?? modal.gift}
          mode={modal.mode}
          event={event}
          onClose={() => setModal(null)}
          onGiftChange={applyGift}
        />
      )}
    </section>
  );
}
