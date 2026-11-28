import { motion } from 'framer-motion';
import { categoryVisual } from '../lib/categories';
import { formatPrice } from '../lib/format';
import { getReservationToken } from '../lib/reservations';
import type { PublicGift } from '../lib/types';

function Placeholder({ category }: { category: string }) {
  const v = categoryVisual(category);
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ backgroundColor: v.tint }}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-16 w-16"
        fill="none"
        stroke={v.color}
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: 0.75 }}
      >
        {v.icon()}
      </svg>
    </div>
  );
}

export function GiftCard({
  gift,
  onReserve,
  onManage,
}: {
  gift: PublicGift;
  onReserve: (g: PublicGift) => void;
  onManage: (g: PublicGift) => void;
}) {
  const mineToken = getReservationToken(gift.id);
  const isMine = gift.status === 'reserved' && !!mineToken;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
      className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-sage/15"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {gift.image_url ? (
          <img
            src={gift.image_url}
            alt={gift.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <Placeholder category={gift.category} />
        )}

        <span className="absolute left-3 top-3 rounded-full bg-cream/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-forest/80 backdrop-blur">
          {gift.category}
        </span>

        {gift.status === 'reserved' && (
          <span className="absolute right-3 top-3 rounded-full bg-terracotta px-3 py-1 text-[11px] font-semibold text-white shadow">
            Reservado ❤️
          </span>
        )}
        {gift.status === 'purchased' && (
          <span className="absolute right-3 top-3 rounded-full bg-forest px-3 py-1 text-[11px] font-semibold text-cream shadow">
            Já temos ✓
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-tight text-forest">{gift.name}</h3>
        {gift.description && (
          <p className="mt-2 line-clamp-2 text-sm text-forest/65">{gift.description}</p>
        )}
        {gift.note && !gift.description && (
          <p className="mt-2 text-sm italic text-sage">{gift.note}</p>
        )}

        {formatPrice(gift.price) && (
          <p className="mt-3 flex items-baseline gap-1.5">
            <span className="font-display text-lg text-terracotta">
              {formatPrice(gift.price)}
            </span>
            <span className="text-[11px] text-forest/40">aprox.</span>
          </p>
        )}

        <div className="mt-auto pt-5">
          {gift.status === 'available' && (
            <button className="btn-primary w-full" onClick={() => onReserve(gift)}>
              Quero presentear
            </button>
          )}

          {gift.status === 'reserved' &&
            (isMine ? (
              <button className="btn-ghost w-full" onClick={() => onManage(gift)}>
                Gerenciar minha reserva
              </button>
            ) : (
              <div className="rounded-full bg-terracotta/10 py-3 text-center text-sm font-medium text-terracotta">
                Presente reservado ❤️
              </div>
            ))}

          {gift.status === 'purchased' && (
            <div className="rounded-full bg-forest/10 py-3 text-center text-sm font-medium text-forest">
              Já temos esse presente!
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
