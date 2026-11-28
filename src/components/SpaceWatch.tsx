import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Orbit } from 'lucide-react';
import type { OsintEvent } from '../types';
import { relativeTime } from '../lib/format';

interface SpaceWatchProps {
  events: OsintEvent[];
  onOpen: (event: OsintEvent) => void;
}

export function SpaceWatch({ events, onOpen }: SpaceWatchProps) {
  const [open, setOpen] = useState(() =>
    typeof window === 'undefined' ? true : window.innerWidth > 720,
  );

  const preview = useMemo(() => {
    const latest = [...events].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
    const seenSources = new Set<string>();
    const diverse: OsintEvent[] = [];
    for (const event of latest) {
      if (seenSources.has(event.source.id)) continue;
      seenSources.add(event.source.id);
      diverse.push(event);
      if (diverse.length === 3) break;
    }
    if (diverse.length < 3) {
      for (const event of latest) {
        if (diverse.some((item) => item.id === event.id)) continue;
        diverse.push(event);
        if (diverse.length === 3) break;
      }
    }
    return diverse.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }, [events]);

  return (
    <aside className={`space-watch ${open ? 'is-open' : 'is-collapsed'}`} aria-label="Orbital watch">
      <button
        type="button"
        className="space-watch-head"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="eyebrow">
          <Orbit size={12} />
          Orbital watch
        </span>
        <span className="space-watch-count">{events.length}</span>
        {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
      </button>

      {open ? (
        <div className="space-watch-body">
          {preview.map((event) => (
            <button
              type="button"
              className="space-watch-item"
              key={event.id}
              onClick={() => onOpen(event)}
            >
              <span className="space-watch-meta">
                <span>{event.source.name}</span>
                <span>{relativeTime(event.publishedAt)}</span>
              </span>
              <span className="space-watch-title">{event.title}</span>
            </button>
          ))}
          {!events.length ? (
            <span className="space-watch-empty">No orbital traffic in this cycle.</span>
          ) : null}
          <div className="space-watch-foot">
            <span className="space-watch-pulse" />
            OFF-WORLD FEED
          </div>
        </div>
      ) : null}
    </aside>
  );
}
