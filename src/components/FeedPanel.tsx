import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Database,
  FileText,
  MapPin,
  Radio,
  Search,
  SlidersHorizontal,
  TriangleAlert,
  X,
} from 'lucide-react';
import type {
  CategoryFilter,
  EventsResponse,
  Meta,
  OsintEvent,
  RailTab,
  SourceStatus,
} from '../types';
import { CATEGORY_META } from '../types';
import { relativeTime } from '../lib/format';
import { useClock } from '../hooks/useEvents';
import type { CyberVectorFilter } from '../lib/cyber';
import { classifyCyber, getCyberVectorMeta } from '../lib/cyber';
import { Sitrep } from './Sitrep';
import { SourcesPanel } from './SourcesPanel';

interface FeedPanelProps {
  events: OsintEvent[];
  category: CategoryFilter;
  cyberVector: CyberVectorFilter;
  region: string;
  query: string;
  setQuery: (value: string) => void;
  meta: Meta | null;
  statuses: SourceStatus[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onResetFilters: () => void;
  onOpen: (event: OsintEvent) => void;
  data: EventsResponse | null;
}

function FeedCard({
  event,
  index,
  onOpen,
}: {
  event: OsintEvent;
  index: number;
  onOpen: (event: OsintEvent) => void;
}) {
  const vector = event.category === 'cyber' ? getCyberVectorMeta(classifyCyber(event)) : null;
  return (
    <button
      type="button"
      className={`feed-card ${event.category} ${event.priority === 'high' ? 'is-priority' : ''}`}
      onClick={() => onOpen(event)}
      style={{ '--stagger': `${Math.min(index, 14) * 28}ms` } as React.CSSProperties}
    >
      <span className="feed-card-rail" aria-hidden="true" />
      <span className="feed-card-top">
        <span className={`category-badge ${event.category}`}>
          {CATEGORY_META[event.category].short}
        </span>
        {vector ? (
          <span className={`feed-vector-tag vector-${vector.id}`} title={vector.label}>
            <i />
            {vector.short}
          </span>
        ) : null}
        <span className="feed-source">{event.source.name}</span>
        <span className="feed-time">{relativeTime(event.publishedAt)}</span>
      </span>
      <span className="feed-headline">{event.title}</span>
      <span className="feed-card-bottom">
        <span className="feed-location">
          <MapPin size={11} />
          {event.location?.label ?? 'Unlocated / global'}
        </span>
        {event.priority !== 'normal' ? (
          <span className={`priority-tag ${event.priority}`}>
            {event.priority === 'high' ? 'PRIORITY' : 'ELEVATED'}
          </span>
        ) : null}
        <ArrowUpRight className="feed-open-icon" size={13} />
      </span>
    </button>
  );
}

function FeedSkeleton() {
  return (
    <div className="feed-skeleton" aria-label="Loading intelligence stream">
      {Array.from({ length: 7 }, (_, index) => (
        <div className="skeleton-card" key={index}>
          <span className="skeleton-line short" />
          <span className="skeleton-line" />
          <span className="skeleton-line medium" />
          <span className="skeleton-line tiny" />
        </div>
      ))}
    </div>
  );
}

function Countdown({ target }: { target: string | undefined }) {
  const now = useClock();
  if (!target) return <span>Awaiting next sweep</span>;
  const seconds = Math.max(0, Math.floor((new Date(target).getTime() - now.getTime()) / 1000));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return (
    <span className="rail-countdown">
      AUTO-SWEEP IN {String(minutes).padStart(2, '0')}:{String(remainder).padStart(2, '0')}
    </span>
  );
}

export function FeedPanel({
  events,
  category,
  cyberVector,
  region,
  query,
  setQuery,
  meta,
  statuses,
  loading,
  error,
  onRetry,
  onResetFilters,
  onOpen,
  data,
}: FeedPanelProps) {
  const [tab, setTab] = useState<RailTab>('feed');
  const searchRef = useRef<HTMLInputElement>(null);
  const now = useClock(30_000);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;
      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        setTab('feed');
        window.setTimeout(() => searchRef.current?.focus(), 20);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const categoryLabel = useMemo(() => {
    if (category === 'all') return 'All signals';
    if (category === 'cyber' && cyberVector !== 'all') {
      return `Cyber · ${getCyberVectorMeta(cyberVector).label}`;
    }
    return CATEGORY_META[category].label;
  }, [category, cyberVector]);

  return (
    <aside className="rail" aria-label="Intelligence stream">
      <header className="rail-header">
        <div className="rail-kicker">
          <span className={`live-dot ${meta?.stale ? 'stale' : ''}`} />
          <span>{meta?.stale ? 'CACHED STREAM' : 'LIVE INTELLIGENCE'}</span>
          <span className="rail-kicker-line" />
          <span className="rail-generated">
            {meta ? new Date(meta.generatedAt).toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
              timeZone: 'UTC',
            }) : '--:--'} UTC
          </span>
        </div>

        <div className="rail-title-row">
          <div>
            <h2>Signal desk</h2>
            <p>
              {events.length} intercepts · {region === 'all' ? 'global scope' : region}
            </p>
          </div>
          <span className="rail-scope-chip">{categoryLabel}</span>
        </div>

        <div className="rail-tabs" role="tablist" aria-label="Intelligence views">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'feed'}
            className={tab === 'feed' ? 'active' : ''}
            onClick={() => setTab('feed')}
          >
            <Radio size={13} />
            Feed <span>{events.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sitrep'}
            className={tab === 'sitrep' ? 'active' : ''}
            onClick={() => setTab('sitrep')}
          >
            <FileText size={13} />
            Sitrep
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'sources'}
            className={tab === 'sources' ? 'active' : ''}
            onClick={() => setTab('sources')}
          >
            <Database size={13} />
            Sources <span>{meta?.sourcesOnline ?? 0}</span>
          </button>
        </div>

        {tab === 'feed' ? (
          <div className="feed-tools">
            <label className="search-field">
              <Search size={14} />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search intercepts, regions, sources…"
                aria-label="Search intercepts"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="search-clear"
                >
                  <X size={13} />
                </button>
              ) : (
                <kbd>/</kbd>
              )}
            </label>
            <span className="sort-indicator">
              <SlidersHorizontal size={12} />
              NEWEST
            </span>
          </div>
        ) : null}
      </header>

      {error ? (
        <div className="rail-error">
          <TriangleAlert size={14} />
          <span>{error}</span>
          <button type="button" onClick={onRetry}>Retry</button>
        </div>
      ) : null}

      <div className="rail-body">
        {tab === 'feed' ? (
          loading && !data ? (
            <FeedSkeleton />
          ) : events.length ? (
            <div className="feed-list">
              {events.map((event, index) => (
                <FeedCard key={event.id} event={event} index={index} onOpen={onOpen} />
              ))}
              <div className="feed-endcap">
                <span />
                END OF CURRENT CYCLE
                <span />
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-reticle">
                <Radio size={22} />
              </div>
              <h3>No intercepts in scope</h3>
              <p>Adjust the category, region, or search filters to widen the signal window.</p>
              <button type="button" onClick={onResetFilters}>
                Reset filters
              </button>
            </div>
          )
        ) : null}

        {tab === 'sitrep' && data ? (
          <Sitrep
            events={events}
            statuses={statuses}
            meta={data.meta}
            onOpen={onOpen}
            now={now}
          />
        ) : null}

        {tab === 'sources' && data ? (
          <SourcesPanel statuses={statuses} meta={data.meta} loading={loading} />
        ) : null}
      </div>

      <footer className="rail-footer">
        <span className="footer-system">
          <span className={`live-dot ${meta?.stale ? 'stale' : ''}`} />
          {meta?.sourcesOnline ?? 0}/{meta?.sourcesTotal ?? 0} SOURCES
        </span>
        <Countdown target={meta?.nextRefreshAt} />
      </footer>
    </aside>
  );
}
