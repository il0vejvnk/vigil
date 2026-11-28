import { useMemo } from 'react';
import { ArrowUpRight, Crosshair, MapPinned, Radar, TriangleAlert } from 'lucide-react';
import type { Meta, OsintEvent, SourceStatus } from '../types';
import { CATEGORY_META } from '../types';
import type { MainCategory } from '../types';
import { percent, relativeTime } from '../lib/format';

interface SitrepProps {
  events: OsintEvent[];
  statuses: SourceStatus[];
  meta: Meta;
  onOpen: (event: OsintEvent) => void;
  now: Date;
}

export function Sitrep({ events, statuses, meta, onOpen, now }: SitrepProps) {
  const analysis = useMemo(() => {
    const total = events.length;
    const counts: Record<MainCategory, number> = {
      geopolitical: 0,
      political: 0,
      cyber: 0,
      disaster: 0,
    };
    const regions = new Map<string, number>();
    const countries = new Map<string, number>();
    const sources = new Map<string, number>();
    const tags = new Map<string, number>();
    let high = 0;
    let elevated = 0;
    let located = 0;

    for (const event of events) {
      if (event.category !== 'space') counts[event.category] += 1;
      if (event.location) {
        located += 1;
        regions.set(event.location.region, (regions.get(event.location.region) ?? 0) + 1);
        countries.set(event.location.country, (countries.get(event.location.country) ?? 0) + 1);
      }
      sources.set(event.source.name, (sources.get(event.source.name) ?? 0) + 1);
      if (event.priority === 'high') high += 1;
      if (event.priority === 'elevated') elevated += 1;
      for (const tag of event.tags) tags.set(tag, (tags.get(tag) ?? 0) + 1);
    }

    const sortedRegions = [...regions.entries()].sort((a, b) => b[1] - a[1]);
    const sortedCountries = [...countries.entries()].sort((a, b) => b[1] - a[1]);
    const sortedSources = [...sources.entries()].sort((a, b) => b[1] - a[1]);
    const sortedTags = [...tags.entries()].sort((a, b) => b[1] - a[1]);
    const priorityEvents = events
      .filter((event) => event.priority !== 'normal')
      .sort((a, b) => {
        if (a.priority !== b.priority) return a.priority === 'high' ? -1 : 1;
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      })
      .slice(0, 5);

    return {
      total,
      counts,
      located,
      high,
      elevated,
      sortedRegions,
      sortedCountries,
      sortedSources,
      sortedTags,
      priorityEvents,
    };
  }, [events]);

  if (!events.length) {
    return (
      <div className="empty-state sitrep-empty">
        <div className="empty-reticle">
          <Radar size={22} />
        </div>
        <h3>No signals to assess</h3>
        <p>Widen the current filters to generate a situation report.</p>
      </div>
    );
  }

  const topRegion = analysis.sortedRegions[0];
  const topCountry = analysis.sortedCountries[0];
  const cyberShare = percent(analysis.counts.cyber, analysis.total);
  const hazardShare = percent(analysis.counts.disaster, analysis.total);
  const maxRegion = topRegion?.[1] ?? 1;
  const coverage = percent(analysis.located, analysis.total);
  const online = statuses.filter((source) => source.status === 'ok').length;
  const avgLatency = Math.round(
    statuses.filter((source) => source.status === 'ok').reduce((sum, source) => sum + source.latencyMs, 0) /
      Math.max(1, online),
  );

  let lead = `${analysis.total} intercepts are currently in scope across ${analysis.sortedRegions.length || 'no'} ${analysis.sortedRegions.length === 1 ? 'region' : 'regions'}.`;
  if (topRegion && topCountry) {
    lead += ` ${topRegion[0]} is the densest cluster (${topRegion[1]} signals), with ${topCountry[0]} the most frequently referenced country.`;
  }
  lead += ` Cyber coverage represents ${cyberShare}% of the stream; ${analysis.high} high-priority indicators were flagged by keyword heuristics.`;
  if (analysis.counts.disaster) {
    lead += ` Natural-hazard coverage accounts for ${hazardShare}% of the stream (${analysis.counts.disaster} signals).`;
  }

  return (
    <div className="sitrep">
      <section className="sitrep-intro">
        <div className="sitrep-title-row">
          <span className="eyebrow">
            <Crosshair size={11} />
            Automated readout
          </span>
          <span className="sitrep-time">{relativeTime(meta.generatedAt, now.getTime())}</span>
        </div>
        <h3>Situation report</h3>
        <p>{lead}</p>
        <div className="sitrep-status-line">
          <span><i className="status-dot ok" />{online}/{statuses.length} feeds online</span>
          <span><i className="status-dot" />{avgLatency}ms avg latency</span>
          <span className={meta.stale ? 'warn' : ''}>
            <i className={`status-dot ${meta.stale ? 'warn' : 'ok'}`} />
            {meta.stale ? 'cached snapshot' : 'live sweep'}
          </span>
        </div>
      </section>

      <section className="sitrep-kpis" aria-label="Report indicators">
        <div>
          <span>HIGH PRIORITY</span>
          <strong>{analysis.high}</strong>
        </div>
        <div>
          <span>ELEVATED</span>
          <strong>{analysis.elevated}</strong>
        </div>
        <div>
          <span>GEOLOCATED</span>
          <strong>{coverage}%</strong>
        </div>
        <div>
          <span>COUNTRIES</span>
          <strong>{analysis.sortedCountries.length}</strong>
        </div>
      </section>

      <section className="sitrep-section">
        <header>
          <span>Priority queue</span>
          <span className="section-count">{analysis.priorityEvents.length.toString().padStart(2, '0')}</span>
        </header>
        {analysis.priorityEvents.length ? (
          <div className="priority-list">
            {analysis.priorityEvents.map((event, index) => (
              <button type="button" key={event.id} onClick={() => onOpen(event)}>
                <span className="priority-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="priority-copy">
                  <span className="priority-meta">
                    <i className={`category-dot ${event.category}`} />
                    {CATEGORY_META[event.category].short} · {event.location?.label ?? 'Global'}
                  </span>
                  <strong>{event.title}</strong>
                </span>
                <ArrowUpRight size={13} />
              </button>
            ))}
          </div>
        ) : (
          <div className="section-empty">
            <TriangleAlert size={13} />
            No priority indicators in the current scope.
          </div>
        )}
      </section>

      <section className="sitrep-section">
        <header>
          <span>Regional distribution</span>
          <MapPinned size={13} />
        </header>
        <div className="region-bars">
          {analysis.sortedRegions.map(([name, count]) => (
            <div className="region-bar-row" key={name}>
              <span className="region-bar-label">{name}</span>
              <span className="region-bar-track">
                <span style={{ width: `${Math.max(5, (count / maxRegion) * 100)}%` }} />
              </span>
              <span className="region-bar-value">{count}</span>
            </div>
          ))}
          {!analysis.sortedRegions.length ? (
            <div className="section-empty">No geolocated events in scope.</div>
          ) : null}
        </div>
      </section>

      <section className="sitrep-section">
        <header>
          <span>Watchlist terms</span>
          <span className="section-note">MENTIONS</span>
        </header>
        <div className="watchlist">
          {analysis.sortedTags.slice(0, 12).map(([tag, count]) => (
            <span key={tag}>
              {tag}
              <b>{count}</b>
            </span>
          ))}
          {!analysis.sortedTags.length ? <span className="muted-chip">No watchlist hits</span> : null}
        </div>
      </section>

      <section className="sitrep-section source-mix-section">
        <header>
          <span>Most active feeds</span>
          <span className="section-note">INTERCEPTS</span>
        </header>
        <div className="source-mix">
          {analysis.sortedSources.slice(0, 4).map(([name, count]) => (
            <div key={name}>
              <span>{name}</span>
              <i style={{ width: `${Math.max(8, percent(count, analysis.total) * 2.2)}%` }} />
              <b>{count}</b>
            </div>
          ))}
        </div>
      </section>

      <p className="method-note">
        Automated synthesis from open-source headlines. Priority levels are keyword-based indicators,
        not verified assessments. Corroborate against primary reporting.
      </p>
    </div>
  );
}
