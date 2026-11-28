import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSiteData } from '../lib/siteData';
import { Reveal } from './Reveal';
import { Divider } from './Decor';

export function PhotoGallery() {
  const { photos } = useSiteData();
  const [lightbox, setLightbox] = useState<number | null>(null);

  if (photos.length === 0) return null;

  return (
    <section id="galeria" className="py-20 sm:py-28">
      <div className="section">
        <Reveal className="text-center">
          <p className="eyebrow">Nossos momentos</p>
          <h2 className="mt-3 font-display text-4xl text-forest sm:text-5xl">
            Um pouquinho da nossa história
          </h2>
          <Divider className="mt-6" />
        </Reveal>

        <div className="mt-12 columns-2 gap-4 sm:columns-3">
          {photos.map((p, i) => (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.06 }}
              onClick={() => setLightbox(i)}
              className="mb-4 block w-full overflow-hidden rounded-2xl shadow-card ring-1 ring-sage/15"
            >
              <img
                src={p.url}
                alt={p.caption ?? 'Foto do casal'}
                loading="lazy"
                className="w-full transition-transform duration-700 hover:scale-105"
              />
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightbox !== null && photos[lightbox] && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-forest-deep/90 p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <motion.img
              key={photos[lightbox].id}
              src={photos[lightbox].url}
              alt={photos[lightbox].caption ?? ''}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="max-h-[85vh] max-w-full rounded-lg object-contain shadow-soft"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
