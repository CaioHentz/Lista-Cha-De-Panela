import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { EventConfig } from '../lib/types';

interface NavItem {
  href: string;
  label: string;
  enabled: boolean;
}

export function Nav({ event }: { event: EventConfig }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const items: NavItem[] = [
    { href: '#evento', label: 'O evento', enabled: true },
    { href: '#presentes', label: 'Presentes', enabled: !!event.feature_gifts },
    { href: '#mural', label: 'Mural', enabled: !!event.feature_messages },
    { href: '#confirmar', label: 'Confirmar presença', enabled: !!event.feature_rsvp },
  ].filter((i) => i.enabled);

  const go = (href: string) => {
    setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  const monogram = event.couple
    .split('&')
    .map((p) => p.trim()[0])
    .filter(Boolean)
    .join('');

  return (
    <header
      className={[
        'fixed inset-x-0 top-0 z-40 transition-all duration-500',
        scrolled ? 'bg-cream/90 shadow-[0_1px_0_rgba(135,151,125,0.2)] backdrop-blur' : 'bg-transparent',
      ].join(' ')}
    >
      <nav className="section flex h-16 items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2 font-display text-lg text-forest"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-sm text-cream">
            {monogram}
          </span>
          <span className="hidden sm:inline">{event.couple}</span>
        </button>

        <div className="hidden items-center gap-7 md:flex">
          {items.map((i) => (
            <button
              key={i.href}
              onClick={() => go(i.href)}
              className="text-sm font-medium text-forest/70 transition hover:text-forest"
            >
              {i.label}
            </button>
          ))}
        </div>

        <button
          className="flex h-10 w-10 items-center justify-center rounded-full text-forest ring-1 ring-sage/30 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
          aria-expanded={open}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-cream/95 backdrop-blur md:hidden"
          >
            <div className="section flex flex-col gap-1 pb-4">
              {items.map((i) => (
                <button
                  key={i.href}
                  onClick={() => go(i.href)}
                  className="rounded-xl px-3 py-3 text-left text-base font-medium text-forest/80 hover:bg-sage/10"
                >
                  {i.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
