import { Sprig } from './Decor';
import { formatShortDate } from '../lib/format';
import type { EventConfig } from '../lib/types';

export function Footer({ event }: { event: EventConfig }) {
  return (
    <footer className="bg-forest-deep py-16 text-cream">
      <div className="section flex flex-col items-center text-center">
        <Sprig className="h-8 w-28 text-sage" />
        <h3 className="mt-5 font-display text-4xl">{event.couple}</h3>
        <p className="mt-2 text-sm uppercase tracking-widest2 text-sage">
          Chá de Panela · {formatShortDate(event.event_date)}
        </p>

        <p className="mt-10 max-w-md text-xs leading-relaxed text-cream/50">
          Feito com carinho para celebrar o começo dessa nova história. 🍃
        </p>
      </div>
    </footer>
  );
}
