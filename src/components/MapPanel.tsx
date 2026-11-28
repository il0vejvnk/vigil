import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, Tooltip, useMap, useMapEvents, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import {
  ArrowUpRight,
  Crosshair,
  Layers3,
  MapPin,
  Maximize2,
  Radar,
  Radio,
  X,
} from 'lucide-react';
import type { CategoryFilter, OsintEvent } from '../types';
import { CATEGORY_META, MAIN_CATEGORIES, REGIONS } from '../types';
import { relativeTime } from '../lib/format';
import { classifyCyber, CYBER_VECTORS } from '../lib/cyber';
import type { CyberVector, CyberVectorFilter } from '../lib/cyber';
import { SpaceWatch } from './SpaceWatch';
import { CyberHud } from './CyberHud';

interface MapPanelProps {
  events: OsintEvent[];
  visibleEvents: OsintEvent[];
  locatedEvents: OsintEvent[];
  spaceEvents: OsintEvent[];
  totalCount: number;
  category: CategoryFilter;
  cyberVector: CyberVectorFilter;
  region: string;
  query: string;
  selected: OsintEvent | null;
  onCategoryChange: (category: CategoryFilter) => void;
  onCyberVectorChange: (vector: CyberVectorFilter) => void;
  onRegionChange: (region: string) => void;
  onSelect: (event: OsintEvent | null) => void;
  onOpen: (event: OsintEvent) => void;
}

interface MouseReadoutProps {
  onChange: (value: string) => void;
}

function MouseReadout({ onChange }: MouseReadoutProps) {
  useMapEvents({
    mousemove(event) {
      onChange(
        `${Math.abs(event.latlng.lat).toFixed(2)}°${event.latlng.lat >= 0 ? 'N' : 'S'}  /  ${Math.abs(event.latlng.lng).toFixed(2)}°${event.latlng.lng >= 0 ? 'E' : 'W'}`,
      );
    },
    mouseout() {
      onChange('LAT --.--  /  LON --.--');
    },
  });
  return null;
}

function worldZoom(map: L.Map) {
  const width = map.getSize().x;
  return Math.max(0.6, Math.min(2.8, Math.log2(Math.max(320, width) / 256) - 0.02));
}

const REGION_VIEWS: Record<string, { center: [number, number]; zoom: number }> = {
  Africa: { center: [2, 20], zoom: 2.8 },
  'Asia-Pacific': { center: [16, 112], zoom: 2.55 },
  'Central Asia': { center: [42, 64], zoom: 3.1 },
  Europe: { center: [52, 16], zoom: 3.15 },
  'Latin America': { center: [-12, -65], zoom: 2.65 },
  'Middle East': { center: [29, 44], zoom: 3.25 },
  'North America': { center: [42, -100], zoom: 2.75 },
  'South Asia': { center: [22, 78], zoom: 3.2 },
};

function MapHomeView({ token, region }: { token: number; region: string }) {
  const map = useMap();
  const previousRegion = useRef(region);

  useEffect(() => {
    const fitWorld = () => {
      const zoom = worldZoom(map);
      if (token > 0) {
        map.flyTo([20, 12], zoom, { duration: 0.8 });
      } else {
        map.setView([20, 12], zoom, { animate: false });
      }
    };
    const frame = window.requestAnimationFrame(fitWorld);
    return () => window.cancelAnimationFrame(frame);
  }, [map, token]);

  useEffect(() => {
    if (previousRegion.current === region) return;
    previousRegion.current = region;
    if (region === 'all') {
      map.flyTo([20, 12], worldZoom(map), { duration: 0.8 });
      return;
    }
    const view = REGION_VIEWS[region];
    if (view) map.flyTo(view.center, view.zoom, { duration: 0.85 });
  }, [map, region]);

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
}

function markerFor(event: OsintEvent, isSelected: boolean, cyberMode: boolean) {
  const category = event.category;
  const vectorClass =
    cyberMode && category === 'cyber' ? `vector-${classifyCyber(event)}` : '';
  return L.divIcon({
    className: `map-pin ${category} ${vectorClass} ${event.priority === 'high' ? 'is-priority' : ''} ${isSelected ? 'is-selected' : ''}`,
    html: `<span class="map-pin-wave"></span><span class="map-pin-core"></span>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });
}

export function MapPanel({
  events,
  visibleEvents,
  locatedEvents,
  spaceEvents,
  totalCount,
  category,
  cyberVector,
  region,
  query,
  selected,
  onCategoryChange,
  onCyberVectorChange,
  onRegionChange,
  onSelect,
  onOpen,
}: MapPanelProps) {
  const [coordinates, setCoordinates] = useState('LAT --.--  /  LON --.--');
  const [resetToken, setResetToken] = useState(0);
  const [mapReady, setMapReady] = useState(false);

  const visiblePins = useMemo(
    () =>
      [...locatedEvents].sort((a, b) => {
        const priority = { high: 3, elevated: 2, normal: 1 };
        return priority[a.priority] - priority[b.priority];
      }),
    [locatedEvents],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: events.length,
      geopolitical: 0,
      political: 0,
      cyber: 0,
      disaster: 0,
    };
    for (const event of events) {
      if (event.category !== 'space') counts[event.category] += 1;
    }
    return counts;
  }, [events]);

  const isCyberMode = category === 'cyber';
  const cyberEvents = useMemo(
    () => events.filter((event) => event.category === 'cyber'),
    [events],
  );
  const vectorCounts = useMemo(() => {
    const counts = Object.fromEntries(
      CYBER_VECTORS.map((vector) => [vector.id, 0]),
    ) as Record<CyberVector, number>;
    for (const event of cyberEvents) {
      counts[classifyCyber(event)] += 1;
    }
    return counts;
  }, [cyberEvents]);
  const presentVectors = CYBER_VECTORS.filter((vector) => vectorCounts[vector.id] > 0);

  return (
    <section className="map-panel" aria-label="Global event map">
      <header className="map-toolbar">
        <div className="map-heading">
          <span className="eyebrow">
            {isCyberMode ? <Radar size={11} /> : <Radio size={11} />}
            {isCyberMode ? 'Cyber reporting layer' : 'Operational picture'}
          </span>
          <h1>{isCyberMode ? 'Cyber threat surface' : 'Global event map'}</h1>
        </div>

        <div className="map-controls">
          <div className="category-filter" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={`filter-chip ${category === 'all' ? 'active' : ''}`}
              aria-pressed={category === 'all'}
              onClick={() => onCategoryChange('all')}
            >
              All <span>{categoryCounts.all}</span>
            </button>
            {MAIN_CATEGORIES.map((key) => (
              <button
                type="button"
                key={key}
                className={`filter-chip ${key} ${category === key ? 'active' : ''}`}
                aria-pressed={category === key}
                onClick={() => onCategoryChange(key)}
              >
                <i />
                {CATEGORY_META[key].short}
                <span>{categoryCounts[key]}</span>
              </button>
            ))}
          </div>

          <label className="region-select">
            <span className="sr-only">Filter by region</span>
            <select value={region} onChange={(event) => onRegionChange(event.target.value)}>
              <option value="all">All regions</option>
              {REGIONS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="tool-button"
            onClick={() => setResetToken((value) => value + 1)}
            aria-label="Reset map view"
            title="Reset map view"
          >
            <Crosshair size={15} />
          </button>
        </div>
      </header>

      {isCyberMode ? (
        <div className="cyber-filter-row">
          <span className="cyber-filter-label">
            <Radar size={12} />
            THREAT VECTOR
          </span>
          <div className="cyber-filter-chips" role="group" aria-label="Filter cyber threat vector">
            <button
              type="button"
              className={`vector-chip ${cyberVector === 'all' ? 'active' : ''}`}
              aria-pressed={cyberVector === 'all'}
              onClick={() => onCyberVectorChange('all')}
            >
              All <span>{cyberEvents.length}</span>
            </button>
            {presentVectors.map((vector) => (
              <button
                type="button"
                key={vector.id}
                className={`vector-chip vector-${vector.id} ${cyberVector === vector.id ? 'active' : ''}`}
                aria-pressed={cyberVector === vector.id}
                onClick={() => onCyberVectorChange(vector.id)}
              >
                <i style={{ background: vector.color }} />
                {vector.short}
                <span>{vectorCounts[vector.id]}</span>
              </button>
            ))}
          </div>
          <span className="cyber-filter-note">OSINT / REPORTING</span>
        </div>
      ) : null}

      <div className={`map-stage ${mapReady ? 'is-ready' : ''} ${isCyberMode ? 'cyber-mode' : ''}`}>
        <MapContainer
          center={[20, 12]}
          zoom={2}
          minZoom={0.6}
          maxZoom={7}
          zoomSnap={0.1}
          zoomControl={false}
          worldCopyJump
          maxBounds={[[-85, -200], [85, 200]]}
          maxBoundsViscosity={0.7}
          attributionControl
          whenReady={() => setMapReady(true)}
        >
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a> — Esri, DeLorme, NAVTEQ'
            maxZoom={10}
            className="map-tiles"
          />
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
            maxZoom={10}
            className="map-label-tiles"
            attribution=""
          />
          <MouseReadout onChange={setCoordinates} />
          <MapHomeView token={resetToken} region={region} />
          <ZoomControl position="bottomright" />

          {visiblePins.map((event) => {
            if (!event.location) return null;
            const isSelected = selected?.id === event.id;
            return (
              <Marker
                key={event.id}
                position={[event.location.lat, event.location.lon]}
                icon={markerFor(event, isSelected, isCyberMode)}
                title={`${event.title} — ${event.location.label}`}
                alt={`${CATEGORY_META[event.category].label} signal: ${event.title}`}
                zIndexOffset={isSelected ? 1000 : event.priority === 'high' ? 400 : 0}
                eventHandlers={{
                  click: () => onSelect(event),
                }}
              >
                <Tooltip direction="top" offset={[0, -12]} opacity={1} className="map-tooltip">
                  <span className={`tooltip-category ${event.category}`}>
                    {CATEGORY_META[event.category].short}
                  </span>
                  <strong>{event.title}</strong>
                  <small>
                    {event.source.name} · {relativeTime(event.publishedAt)}
                  </small>
                </Tooltip>
              </Marker>
            );
          })}
        </MapContainer>

        <div className="map-grid-overlay" aria-hidden="true" />
        <div className="map-vignette" aria-hidden="true" />

        {isCyberMode ? (
          <>
            <div className="cyber-tint" aria-hidden="true" />
            <div className="cyber-radar-sweep" aria-hidden="true" />
            <div className="cyber-scanline" aria-hidden="true" />
            <CyberHud
              visibleEvents={visibleEvents}
              vectorCounts={vectorCounts}
              visibleCount={totalCount}
              activeVector={cyberVector}
            />
          </>
        ) : (
          <div className="map-hud">
            <div className="hud-title">
              <Layers3 size={13} />
              <span>Live signal layer</span>
              <span className="hud-live">LIVE</span>
            </div>
            <div className="hud-stats">
              <span>
                <strong>{visiblePins.length}</strong> geolocated
              </span>
              <span>
                <strong>{totalCount}</strong> in scope
              </span>
            </div>
            <div className="hud-legend">
              <span><i className="legend-geopolitical" /> Geopolitical</span>
              <span><i className="legend-political" /> Political</span>
              <span><i className="legend-cyber" /> Cyber</span>
              <span><i className="legend-disaster" /> Natural hazard</span>
              <span><i className="legend-priority" /> Priority</span>
            </div>
            {query ? (
              <div className="hud-query">
                FILTER <strong>“{query}”</strong>
              </div>
            ) : null}
          </div>
        )}

        <div className="map-coordinate-readout" aria-hidden="true">
          <Crosshair size={12} />
          {coordinates}
        </div>

        {selected?.location ? (
          <div className={`map-preview ${selected.category}`}>
            <button
              type="button"
              className="map-preview-close"
              onClick={() => onSelect(null)}
              aria-label="Close event preview"
            >
              <X size={14} />
            </button>
            <div className="map-preview-meta">
              <span className={`category-badge ${selected.category}`}>
                {CATEGORY_META[selected.category].short}
              </span>
              <span>{selected.source.name}</span>
              <span className="dot-separator" />
              <span>{relativeTime(selected.publishedAt)}</span>
            </div>
            <h3>{selected.title}</h3>
            <div className="map-preview-footer">
              <span>
                <MapPin size={12} />
                {selected.location.label}
              </span>
              <button type="button" onClick={() => onOpen(selected)}>
                Open brief <ArrowUpRight size={13} />
              </button>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          className="map-expand-button"
          title="Recenter global view"
          aria-label="Recenter global view"
          onClick={() => setResetToken((value) => value + 1)}
        >
          <Maximize2 size={14} />
        </button>

        <SpaceWatch events={spaceEvents} onOpen={onOpen} />
      </div>
    </section>
  );
}
