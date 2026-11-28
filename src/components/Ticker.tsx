import type { OsintEvent } from '../types';
import { CATEGORY_META } from '../types';
import { relativeTime } from '../lib/format';

interface TickerProps {
  events: OsintEvent[];
}

export function Ticker({ events }: TickerProps) {
  const items = events.slice(0, 12);
  const display = items.length ? [...items, ...items] : [];

  return (
    <footer className="ticker" aria-label="Latest signals">
      <div className="ticker-label">
        <span className="live-dot" />
        SIGNAL WIRE
      </div>
      <div className="ticker-viewport">
        {display.length ? (
          <div className="ticker-track" style={{ animationDuration: `${Math.max(38, items.length * 8)}s` }}>
            {display.map((event, index) => (
              <span className="ticker-item" key={`${event.id}-${index}`}>
                <i className={`category-dot ${event.category}`} />
                <span className="ticker-category">{CATEGORY_META[event.category].short}</span>
                <span className="ticker-headline">{event.title}</span>
                <span className="ticker-time">{relativeTime(event.publishedAt)}</span>
                <span className="ticker-separator">/</span>
              </span>
            ))}
          </div>
        ) : (
          <span className="ticker-idle">AWAITING SIGNAL ACQUISITION…</span>
        )}
      </div>
      <div className="ticker-end">
        <span>ENC</span>
        <strong>OSINT</strong>
      </div>
    </footer>
  );
}
