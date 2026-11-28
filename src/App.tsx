import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Globe2,
  MapPinned,
  RefreshCw,
  ShieldAlert,
  Swords,
  TriangleAlert,
  Waves,
} from 'lucide-react';
import { useClock, useEvents } from './hooks/useEvents';
import { MapPanel } from './components/MapPanel';
import { FeedPanel } from './components/FeedPanel';
import { EventDrawer } from './components/EventDrawer';
import { Ticker } from './components/Ticker';
import { MetricCard } from './components/MetricCard';
import { Logo } from './components/Logo';
import type { CategoryFilter, MainCategory, OsintEvent } from './types';
import type { CyberVectorFilter } from './lib/cyber';
import { classifyCyber } from './lib/cyber';
import { utcClock, utcDate, percent } from './lib/format';

function matchesQuery(event: OsintEvent, query: string) {
  if (!query) return true;
  const haystack = [
    event.title,
    event.summary,
    event.source.name,
    event.region,
    event.location?.label ?? '',
    event.tags.join(' '),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

function TopbarClock() {
  const now = useClock();
  return (
    <>
      <div className="clock-block">
        <span className="clock-time">{utcClock(now)}</span>
        <span className="clock-zone">UTC</span>
      </div>
      <div className="date-block">{utcDate(now)}</div>
    </>
  );
}

export default function App() {
  const { data, loading, refreshing, error, refresh } = useEvents();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [cyberVector, setCyberVector] = useState<CyberVectorFilter>('all');
  const [region, setRegion] = useState('all');
  const [query, setQuery] = useState('');
  const [mapSelection, setMapSelection] = useState<OsintEvent | null>(null);
  const [activeEvent, setActiveEvent] = useState<OsintEvent | null>(null);

  const scopeEvents = useMemo(() => {
    const events = data?.events ?? [];
    const normalizedQuery = query.trim().toLowerCase();
    return events.filter((event) => {
      if (region !== 'all' && event.region !== region) return false;
      return matchesQuery(event, normalizedQuery);
    });
  }, [data, query, region]);

  const filteredEvents = useMemo(() => {
    const categoryScoped =
      category === 'all' ? scopeEvents : scopeEvents.filter((event) => event.category === category);
    if (category === 'cyber' && cyberVector !== 'all') {
      return categoryScoped.filter((event) => classifyCyber(event) === cyberVector);
    }
    return categoryScoped;
  }, [scopeEvents, category, cyberVector]);

  useEffect(() => {
    if (category !== 'cyber') setCyberVector('all');
  }, [category]);

  const locatedEvents = useMemo(
    () => filteredEvents.filter((event) => event.location),
    [filteredEvents],
  );

  const flashpoints = useMemo(() => {
    const countries = new Set(
      (data?.events ?? [])
        .filter((event) => event.location)
        .map((event) => event.location?.countryCode),
    );
    return countries.size;
  }, [data]);

  useEffect(() => {
    if (mapSelection && !filteredEvents.some((event) => event.id === mapSelection.id)) {
      setMapSelection(null);
    }
  }, [filteredEvents, mapSelection]);

  useEffect(() => {
    if (activeEvent) {
      const stillExists = [...(data?.events ?? []), ...(data?.spaceEvents ?? [])].find(
        (event) => event.id === activeEvent.id,
      );
      if (!stillExists) setActiveEvent(null);
    }
  }, [data, activeEvent]);

  const related = useMemo(() => {
    if (!activeEvent || !data) return [];
    const tags = new Set(activeEvent.tags);
    return [...data.events, ...(data.spaceEvents ?? [])]
      .filter((event) => event.id !== activeEvent.id)
      .map((event) => {
        let score = 0;
        if (event.location?.countryCode && event.location.countryCode === activeEvent.location?.countryCode) score += 4;
        if (event.region === activeEvent.region) score += 1.5;
        if (event.category === activeEvent.category) score += 1;
        score += event.tags.filter((tag) => tags.has(tag)).length * 0.8;
        return { event, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || new Date(b.event.publishedAt).getTime() - new Date(a.event.publishedAt).getTime())
      .slice(0, 4)
      .map((item) => item.event);
  }, [activeEvent, data]);

  const stats = data?.stats;
  const regionCount = stats ? Object.keys(stats.regions).length : 0;
  const totalByCategory = stats
    ? stats.counts.geopolitical +
      stats.counts.political +
      stats.counts.cyber +
      stats.counts.disaster
    : 0;
  const geoShare = stats ? percent(stats.counts.geopolitical, totalByCategory) : 0;
  const geoPriority = data?.events.filter(
    (event) => event.category === 'geopolitical' && event.priority !== 'normal',
  ).length ?? 0;
  const cyberPriority = data?.events.filter(
    (event) => event.category === 'cyber' && event.priority !== 'normal',
  ).length ?? 0;
  const quakeCount = data?.events.filter(
    (event) => event.category === 'disaster' && event.source.id === 'usgs-quakes',
  ).length ?? 0;
  const otherHazardCount = (stats?.counts.disaster ?? 0) - quakeCount;

  const partialCoverage = Boolean(
    data && data.meta.sourcesOnline < data.meta.sourcesTotal,
  );
  const statusLabel = !data
    ? loading
      ? 'LINKING'
      : 'NO LINK'
    : data.meta.stale
      ? 'DEGRADED'
      : partialCoverage
        ? 'PARTIAL COVERAGE'
        : 'SYSTEM LIVE';
  const statusDegraded = Boolean(data?.meta.stale || partialCoverage);

  const toggleCategory = useCallback((next: MainCategory) => {
    setCategory((current) => (current === next ? 'all' : next));
  }, []);

  const closeDrawer = useCallback(() => setActiveEvent(null), []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <Logo />
          <div className="brand-copy">
            <span className="brand-name">VIGIL<span className="brand-slash">/</span>OSINT</span>
            <span className="brand-sub">Global open-source intelligence</span>
          </div>
        </div>

        <div className="topbar-context">
          <span>GLOBAL SIGNAL MONITOR</span>
          <i />
          <span>24H CYCLE</span>
          <span className="clearance">OSINT // UNCLASSIFIED</span>
        </div>

        <div className="topbar-right">
          <div className={`system-state ${statusDegraded ? 'degraded' : ''} ${!data ? 'waiting' : ''}`}>
            <span className={`live-dot ${statusDegraded ? 'stale' : ''}`} />
            <span>{statusLabel}</span>
          </div>

          <TopbarClock />

          <button
            type="button"
            className={`refresh-button ${refreshing ? 'is-refreshing' : ''}`}
            onClick={refresh}
            disabled={refreshing}
            aria-label="Refresh intelligence sources"
          >
            <RefreshCw size={14} />
            <span>{refreshing ? 'Sweeping' : 'Refresh'}</span>
          </button>
        </div>
      </header>

      {error && data ? (
        <div className="degraded-banner">
          <TriangleAlert size={13} />
          <span>Latest sweep failed — showing cached intelligence. {error}</span>
          <button type="button" onClick={refresh}>Retry sweep</button>
        </div>
      ) : null}

      <main className="dashboard">
        <section className="left-stack">
          <div className="metric-grid" aria-label="Signal overview">
            <MetricCard
              icon={Globe2}
              label="Total signals"
              value={data ? data.events.length.toLocaleString() : '—'}
              detail={data ? `+${stats?.lastHour ?? 0} / 60m` : 'Acquiring sources'}
              meter={stats?.counts}
              active={category === 'all'}
              onClick={() => setCategory('all')}
            />
            <MetricCard
              icon={Swords}
              label="Geopolitical"
              value={stats ? stats.counts.geopolitical : '—'}
              detail={data ? `${geoShare}% · ${geoPriority} priority` : '—'}
              tone="geopolitical"
              active={category === 'geopolitical'}
              onClick={() => toggleCategory('geopolitical')}
            />
            <MetricCard
              icon={ShieldAlert}
              label="Cyber alerts"
              value={stats ? stats.counts.cyber : '—'}
              detail={data ? `${cyberPriority} priority` : '—'}
              tone="cyber"
              active={category === 'cyber'}
              onClick={() => toggleCategory('cyber')}
            />
            <MetricCard
              icon={Waves}
              label="Natural hazards"
              value={stats ? stats.counts.disaster : '—'}
              detail={data ? `${quakeCount} quakes · ${Math.max(0, otherHazardCount)} alerts` : '—'}
              tone="disaster"
              active={category === 'disaster'}
              onClick={() => toggleCategory('disaster')}
            />
            <MetricCard
              icon={MapPinned}
              label="Flashpoints"
              value={data ? flashpoints : '—'}
              detail={data ? `${regionCount} regions · ${stats?.located ?? 0} pins` : 'Awaiting geolocation'}
              tone="flashpoint"
            />
          </div>

          <MapPanel
            events={scopeEvents}
            visibleEvents={filteredEvents}
            locatedEvents={locatedEvents}
            spaceEvents={data?.spaceEvents ?? []}
            totalCount={filteredEvents.length}
            category={category}
            cyberVector={cyberVector}
            region={region}
            query={query}
            selected={mapSelection}
            onCategoryChange={setCategory}
            onCyberVectorChange={setCyberVector}
            onRegionChange={setRegion}
            onSelect={setMapSelection}
            onOpen={setActiveEvent}
          />
        </section>

        <FeedPanel
          events={filteredEvents}
          category={category}
          region={region}
          query={query}
          setQuery={setQuery}
          meta={data?.meta ?? null}
          statuses={data?.statuses ?? []}
          loading={loading}
          error={error}
          onRetry={refresh}
          onResetFilters={() => {
            setQuery('');
            setRegion('all');
            setCategory('all');
            setCyberVector('all');
          }}
          cyberVector={cyberVector}
          onOpen={setActiveEvent}
          data={data}
        />
      </main>

      <Ticker events={filteredEvents} />

      <EventDrawer
        event={activeEvent}
        related={related}
        onClose={closeDrawer}
        onOpenRelated={setActiveEvent}
      />

      {!data && !loading ? (
        <div className="startup-failure">
          <div className="startup-failure-card">
            <Activity size={22} />
            <span className="eyebrow">Collection error</span>
            <h2>Source mesh unreachable</h2>
            <p>{error ?? 'The dashboard could not acquire an intelligence payload.'}</p>
            <button type="button" onClick={refresh}>Retry connection</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
