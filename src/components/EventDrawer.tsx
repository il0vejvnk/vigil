import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Clipboard,
  Clock3,
  Compass,
  ExternalLink,
  MapPin,
  Radio,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { OsintEvent } from '../types';
import { CATEGORY_META } from '../types';
import { absoluteTime, relativeTime } from '../lib/format';

interface EventDrawerProps {
  event: OsintEvent | null;
  related: OsintEvent[];
  onClose: () => void;
  onOpenRelated: (event: OsintEvent) => void;
}

function coordinateLabel(lat: number, lon: number) {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'} · ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
}

export function EventDrawer({ event, related, onClose, onOpenRelated }: EventDrawerProps) {
  const [copied, setCopied] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!event) return;
    setCopied(false);
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const onKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [event, onClose]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  if (!event) return null;

  const meta = CATEGORY_META[event.category];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(event.link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleTabTrap = (keyboardEvent: ReactKeyboardEvent<HTMLElement>) => {
    if (keyboardEvent.key !== 'Tab' || !drawerRef.current) return;
    const focusable = Array.from(
      drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (keyboardEvent.shiftKey && document.activeElement === first) {
      keyboardEvent.preventDefault();
      last.focus();
    } else if (!keyboardEvent.shiftKey && document.activeElement === last) {
      keyboardEvent.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="drawer-layer">
      <button
        type="button"
        className="drawer-backdrop"
        onClick={onClose}
        aria-label="Close event brief"
        tabIndex={-1}
      />
      <aside
        ref={drawerRef}
        className={`event-drawer ${event.category}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        onKeyDown={handleTabTrap}
      >
        <header className="drawer-topbar">
          <span className="drawer-code">
            <Radio size={11} />
            INTERCEPT / {event.id.slice(0, 8).toUpperCase()}
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close event brief"
          >
            <X size={17} />
          </button>
        </header>

        <div className="drawer-content">
          <div className="drawer-badges">
            <span className={`category-badge ${event.category}`}>{meta.short}</span>
            <span className="drawer-category-name">{meta.label}</span>
            {event.priority !== 'normal' ? (
              <span className={`priority-tag ${event.priority}`}>
                {event.priority === 'high' ? 'PRIORITY' : 'ELEVATED'}
              </span>
            ) : null}
          </div>

          <h2 id="drawer-title">{event.title}</h2>

          <div className="drawer-byline">
            <span>{event.source.name}</span>
            <span className="dot-separator" />
            <span>{relativeTime(event.publishedAt)}</span>
            <span className="dot-separator" />
            <span>{absoluteTime(event.publishedAt)}</span>
          </div>

          <p className="drawer-summary">
            {event.summary || 'No excerpt was supplied by the source. Open the original report for full details.'}
          </p>

          <div className="drawer-facts">
            <div>
              <span><MapPin size={12} /> Region</span>
              <strong>
                {event.category === 'space'
                  ? 'Space / off-world'
                  : event.location?.region ?? 'Global / unlocated'}
              </strong>
            </div>
            <div>
              <span><Compass size={12} /> Precision</span>
              <strong>
                {event.location?.precision === 'city'
                  ? 'City-level match'
                  : event.location?.precision === 'coordinate'
                    ? 'Coordinate fix'
                    : event.location
                      ? 'Country-level match'
                      : 'No geotag'}
              </strong>
            </div>
            <div>
              <span><Clock3 size={12} /> Published</span>
              <strong>{new Date(event.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</strong>
            </div>
            <div>
              <span><ShieldAlert size={12} /> Priority cue</span>
              <strong className={`priority-copy ${event.priority}`}>{event.priority.toUpperCase()}</strong>
            </div>
          </div>

          {event.location ? (
            <section className="drawer-location">
              <div className="drawer-location-map" aria-hidden="true">
                <div className="location-grid" />
                <span className="location-crosshair">
                  <MapPin size={16} />
                </span>
                <span className="location-label">GEO MATCH</span>
              </div>
              <div className="drawer-location-copy">
                <span className="eyebrow">Inferred location</span>
                <h3>{event.location.label}</h3>
                <p>
                  {event.location.region}
                  {event.location.countryCode ? ` · ${event.location.countryCode}` : ''}
                </p>
                <code>{coordinateLabel(event.location.lat, event.location.lon)}</code>
                <small>Approximate match from named places in the report.</small>
              </div>
            </section>
          ) : (
            <section className="drawer-no-location">
              <Compass size={16} />
              <div>
                <strong>{event.category === 'space' ? 'Off-world feed' : 'No fixed geolocation'}</strong>
                <span>
                  {event.category === 'space'
                    ? 'This item is retained in the orbital desk rather than plotted on the globe.'
                    : 'This item is retained in the stream without a map pin.'}
                </span>
              </div>
            </section>
          )}

          {event.tags.length ? (
            <section className="drawer-tags">
              <span className="eyebrow">Watchlist hits</span>
              <div>
                {event.tags.map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </section>
          ) : null}

          {related.length ? (
            <section className="drawer-related">
              <div className="drawer-section-head">
                <span>Related signals</span>
                <span>{related.length.toString().padStart(2, '0')}</span>
              </div>
              {related.map((item) => (
                <button type="button" key={item.id} onClick={() => onOpenRelated(item)}>
                  <i className={`category-dot ${item.category}`} />
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.source.name} · {relativeTime(item.publishedAt)}</small>
                  </span>
                  <ArrowUpRight size={13} />
                </button>
              ))}
            </section>
          ) : null}

          <div className="drawer-caveat">
            <ShieldAlert size={15} />
            <p>
              <strong>Open-source material.</strong> Content is aggregated automatically and has not been
              independently verified. Location and priority cues are inferred; confirm against the primary source.
            </p>
          </div>
        </div>

        <footer className="drawer-actions">
          <button type="button" className="copy-action" onClick={copyLink}>
            {copied ? <Check size={14} /> : <Clipboard size={14} />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
          <a href={event.link} target="_blank" rel="noreferrer" className="primary-action">
            <ExternalLink size={14} />
            Open source
            <ArrowUpRight size={13} />
          </a>
        </footer>
      </aside>
    </div>
  );
}
