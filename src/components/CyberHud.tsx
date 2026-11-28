import { useMemo } from 'react';
import { Radar } from 'lucide-react';
import type { OsintEvent } from '../types';
import type { CyberVector, CyberVectorFilter } from '../lib/cyber';
import { CYBER_VECTORS } from '../lib/cyber';

interface CyberHudProps {
  visibleEvents: OsintEvent[];
  vectorCounts: Record<CyberVector, number>;
  visibleCount: number;
  activeVector: CyberVectorFilter;
}

export function CyberHud({
  visibleEvents,
  vectorCounts,
  visibleCount,
  activeVector,
}: CyberHudProps) {
  const summary = useMemo(() => {
    const countries = new Set(
      visibleEvents.map((event) => event.location?.countryCode).filter(Boolean),
    );
    const priority = visibleEvents.filter((event) => event.priority !== 'normal').length;
    const mapped = visibleEvents.filter((event) => event.location).length;
    const ranked = CYBER_VECTORS
      .filter((vector) => (vectorCounts[vector.id] ?? 0) > 0)
      .sort((a, b) => (vectorCounts[b.id] ?? 0) - (vectorCounts[a.id] ?? 0))
      .slice(0, 6);
    const max = Math.max(1, ...ranked.map((vector) => vectorCounts[vector.id] ?? 0));
    return { countries: countries.size, priority, mapped, ranked, max };
  }, [visibleEvents, vectorCounts]);

  return (
    <div className="map-hud cyber-hud">
      <div className="hud-title">
        <Radar size={13} />
        <span>Cyber threat surface</span>
        <span className="hud-live">OSINT</span>
      </div>

      <div className="cyber-hud-stats">
        <span><strong>{visibleCount}</strong> in view</span>
        <span><strong>{summary.mapped}</strong> mapped</span>
        <span><strong>{summary.countries}</strong> countries</span>
        <span><strong>{summary.priority}</strong> priority</span>
      </div>

      <div className="cyber-vector-bars">
        {summary.ranked.map((vector) => {
          const count = vectorCounts[vector.id] ?? 0;
          return (
            <div
              className={`cyber-vector-row ${activeVector === vector.id ? 'is-active' : ''}`}
              key={vector.id}
            >
              <span className="cyber-vector-label">
                <i style={{ background: vector.color }} />
                {vector.label}
              </span>
              <span className="cyber-vector-track">
                <span
                  style={{
                    width: `${Math.max(8, (count / summary.max) * 100)}%`,
                    background: vector.color,
                  }}
                />
              </span>
              <b>{count}</b>
            </div>
          );
        })}
      </div>

      <div className="cyber-hud-note">
        <span />
        Reporting density · not endpoint telemetry
      </div>
    </div>
  );
}
