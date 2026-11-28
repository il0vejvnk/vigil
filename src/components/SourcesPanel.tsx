import { useMemo } from 'react';
import { ArrowUpRight, RadioTower, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { Category, Meta, SourceStatus } from '../types';
import { CATEGORY_META, MAIN_CATEGORIES } from '../types';
import { shortUrl } from '../lib/format';

interface SourcesPanelProps {
  statuses: SourceStatus[];
  meta: Meta;
  loading: boolean;
}

export function SourcesPanel({ statuses, meta, loading }: SourcesPanelProps) {
  const groups = useMemo<Record<Category, SourceStatus[]>>(
    () => ({
      geopolitical: statuses.filter((source) => source.category === 'geopolitical'),
      political: statuses.filter((source) => source.category === 'political'),
      cyber: statuses.filter((source) => source.category === 'cyber'),
      disaster: statuses.filter((source) => source.category === 'disaster'),
      space: statuses.filter((source) => source.category === 'space'),
    }),
    [statuses],
  );
  const groupOrder: Category[] = [...MAIN_CATEGORIES, 'space'];
  const online = statuses.filter((source) => source.status === 'ok').length;
  const avgLatency = Math.round(
    statuses.filter((source) => source.status === 'ok').reduce((sum, source) => sum + source.latencyMs, 0) /
      Math.max(1, online),
  );
  const coverage = meta.sourcesTotal ? Math.round((online / meta.sourcesTotal) * 100) : 0;

  return (
    <div className="sources-panel">
      <section className="sources-intro">
        <span className="eyebrow">
          <RadioTower size={11} />
          Collection mesh
        </span>
        <h3>Source health</h3>
        <p>
          Direct collection from {meta.sourcesTotal} open reporting streams and public hazard
          feeds. No aggregator intermediary, no API keys.
        </p>
        <div className="mesh-progress">
          <span style={{ width: `${coverage}%` }} />
        </div>
        <div className="mesh-stats">
          <span><strong>{online}</strong> online</span>
          <span><strong>{meta.sourcesTotal - online}</strong> degraded</span>
          <span><strong>{avgLatency}ms</strong> avg fetch</span>
        </div>
      </section>

      {meta.lastRefreshError ? (
        <div className="source-alert">
          <TriangleAlert size={14} />
          <span>{meta.lastRefreshError}</span>
        </div>
      ) : null}

      {groupOrder.map((category) => (
        <section className="source-group" key={category}>
          <header>
            <span>
              <i className={`category-dot ${category}`} />
              {CATEGORY_META[category].label}
            </span>
            <span>{groups[category].filter((source) => source.status === 'ok').length}/{groups[category].length}</span>
          </header>
          <div>
            {groups[category].map((source) => (
              <a
                className={`source-row ${source.status}`}
                href={source.site}
                target="_blank"
                rel="noreferrer"
                key={source.id}
                title={source.error ?? `${source.itemCount} items · ${source.latencyMs}ms`}
              >
                <span className={`status-dot ${source.status === 'ok' ? 'ok' : 'error'}`} />
                <span className="source-name">
                  <strong>{source.name}</strong>
                  <small>{shortUrl(source.site)}</small>
                </span>
                <span className="source-metric">
                  {source.status === 'ok' ? (
                    <>
                      <strong>{source.itemCount}</strong>
                      <small>{source.latencyMs}ms</small>
                    </>
                  ) : (
                    <small className="source-failed">OFFLINE</small>
                  )}
                </span>
                <ArrowUpRight size={12} className="source-link-icon" />
              </a>
            ))}
          </div>
        </section>
      ))}

      {loading ? (
        <div className="mesh-loading">
          <ShieldCheck size={14} />
          Probing collection nodes…
        </div>
      ) : null}

      <p className="method-note">
        Fetch failures are isolated per source. The dashboard serves the last good snapshot when
        upstream availability drops, and labels stale data accordingly.
      </p>
    </div>
  );
}
