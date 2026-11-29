import { Reveal } from './Reveal';
import { Divider } from './Decor';
import {
  eventDate,
  formatLongDate,
  formatWeekday,
} from '../lib/format';
import type { EventConfig } from '../lib/types';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function googleCalendarUrl(event: EventConfig): string {
  const title = `Chá de Panela · ${event.couple}`;
  const location = [event.venue_name, event.address].filter(Boolean).join(' — ');
  const details = 'Vamos celebrar essa nova fase juntos! ❤️';

  let dates: string;
  if (event.event_time) {
    const start = eventDate(event.event_date, event.event_time);
    // Término fixo às 20:00 (horário de Brasília); se o início já for >= 20:00, usa +2h.
    const eightPm = eventDate(event.event_date, '20:00');
    const end =
      eightPm.getTime() > start.getTime()
        ? eightPm
        : new Date(start.getTime() + 2 * 3600_000);
    const fmt = (d: Date) =>
      `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
        d.getUTCHours(),
      )}${pad(d.getUTCMinutes())}00Z`;
    dates = `${fmt(start)}/${fmt(end)}`;
  } else {
    const [y, m, d] = event.event_date.split('-').map(Number);
    const next = new Date(Date.UTC(y, m - 1, d + 1));
    dates = `${y}${pad(m)}${pad(d)}/${next.getUTCFullYear()}${pad(
      next.getUTCMonth() + 1,
    )}${pad(next.getUTCDate())}`;
  }

  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details,
    location,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}
function CalIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M4 9h16M8 3v4M16 3v4" />
    </svg>
  );
}

export function EventDetails({ event }: { event: EventConfig }) {
  const mapsUrl =
    event.maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      [event.venue_name, event.address].filter(Boolean).join(', '),
    )}`;

  return (
    <section id="evento" className="bg-sage/5 py-20 sm:py-28">
      <div className="section">
        <Reveal className="text-center">
          <p className="eyebrow">Detalhes do evento</p>
          <h2 className="mt-3 font-display text-4xl text-forest sm:text-5xl">
            Onde & quando
          </h2>
          <Divider className="mt-6" />
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <Reveal delay={0.05}>
            <div className="card flex h-full flex-col items-center p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage/15 text-forest">
                <CalIconLarge />
              </span>
              <h3 className="mt-5 font-display text-2xl text-forest">
                {formatWeekday(event.event_date)}
              </h3>
              <p className="mt-1 text-forest/70">{formatLongDate(event.event_date)}</p>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="card flex h-full flex-col items-center p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-terracotta/15 text-terracotta">
                <ClockIcon />
              </span>
              <h3 className="mt-5 font-display text-2xl text-forest">Horário</h3>
              {event.event_time ? (
                <p className="mt-1 text-forest/70">{event.event_time}h</p>
              ) : (
                <p className="mt-1 italic text-sage">a confirmar em breve</p>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.19}>
            <div className="card flex h-full flex-col items-center p-8 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage/15 text-forest">
                <PinIcon />
              </span>
              <h3 className="mt-5 font-display text-2xl text-forest">
                {event.venue_name ?? 'Local'}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-forest/70">{event.address}</p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href={mapsUrl} target="_blank" rel="noreferrer" className="btn-primary">
              <PinIcon /> Como chegar
            </a>
            <a
              href={googleCalendarUrl(event)}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              <CalIcon /> Adicionar ao Google Calendar
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function CalIconLarge() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M4 9h16M8 3v4M16 3v4" />
    </svg>
  );
}
