# VIGIL / OSINT

A live open-source intelligence dashboard for geopolitical, political, cyber, and natural-hazard events, plus a compact orbital news desk. VIGIL pulls 33 public reporting streams and hazard feeds, normalizes and geolocates them, and renders the result as a live world map with a filterable signal desk and automated situation report.

![VIGIL dashboard](docs/preview.jpg)

## What it does

- **Live world map** — geolocated event pins colored by category, priority pulse rings, hover tooltips, event preview card, and a world-fitted view.
- **Natural hazards layer** — live USGS earthquakes and NASA EONET wildfires/storms/volcanoes, plotted at exact coordinates with hazard tags and priority cues.
- **Cyber threat surface** — one-click cyber map with threat-vector filters, vector-colored signals, and a reporting-density HUD.
- **Unified signal desk** — 33 sources, de-duplicated and sorted newest-first, with category filters, region filters, full-text search, and priority cues.
- **Orbital watch** — a compact off-world corner for NASA, SpaceNews, and Spaceflight Now headlines that do not belong on the globe.
- **Automated situation report** — regional distribution, priority queue, watchlist term counts, hazard coverage, feed activity, and a short synthesized readout.
- **Source health** — per-feed status, item counts, and fetch latency, with isolated failure handling.
- **Resilient collection** — 3-minute server cache, on-disk last-good snapshot, stale-data labeling, and manual source refresh.
- **No API keys** — direct RSS/JSON collection, Leaflet map, Esri dark basemap, and local fonts.

## Cyber threat surface

Select `CYB` in the map filters or click the **Cyber alerts** metric to switch the map into a cyber-focused view. It adds:

- a threat-vector filter bar (ransomware, nation-state/APT, data breach, vulnerability, malware, supply chain, DDoS, phishing)
- vector-colored map pins and feed tags
- a cyber HUD with reporting density, mapped signals, priority count, and vector distribution
- a live radar-sweep treatment and an explicit reporting-layer label

![Cyber threat surface](docs/cyber-preview.jpg)

This is **open-source reporting density, not endpoint telemetry**. A Kaspersky-style live detection map needs access to licensed sensor telemetry; VIGIL intentionally does not invent attack paths or fake location data. Cyber events are mapped only when a report names a place.

## Quick start

Requires Node.js 20.19+ (Node 24 recommended).

**Windows shortcut:** double-click `run.cmd`. It installs dependencies if needed, builds the app, starts the server, and opens <http://localhost:8799>.

Manual commands:

```bash
npm install
npm run dev
```

- Web app: <http://localhost:5180>
- API: <http://localhost:8799>

For a production-style run:

```bash
npm run build
npm start
```

Open <http://localhost:8799>. Set `PORT` to override the API / static server port. Set `HOST=127.0.0.1` to restrict manual `npm start` runs to the local machine (`run.cmd` already does this).

## Sharing and privacy

- The app has **no accounts, cookies, analytics, database, API keys, or private feeds**. It only handles public headlines, public source URLs, and public hazard data.
- Generated files (`node_modules/`, `dist/`, `server/.cache/`) are gitignored. If you upload by dragging a folder instead of using git, remove those first.
- `run.cmd` binds to `127.0.0.1` (local-only). The server has no authentication; it is designed to display public data. If you expose it on the internet, set `HOST=0.0.0.0`, use HTTPS, and add rate limiting, especially around `GET /api/events?refresh=1`.
- GitHub Pages cannot run the Node collector. Deploy the backend to a Node host (Render, Fly, Railway, a VPS) or run it locally.
- Esri map tiles load directly in the visitor's browser, so normal IP/referrer exposure applies. No other third-party scripts or trackers are loaded.
- News excerpts remain the property of their publishers. The application code is released under the MIT License.

## Stack

- React 19 + TypeScript + Vite
- Leaflet / React Leaflet with an Esri dark canvas basemap
- Express 5 for collection, normalization, cache, and static serving
- `rss-parser` for feed parsing
- `world-countries` for country metadata and a curated city/gazetteer index
- Space Grotesk + IBM Plex Mono, served locally via Fontsource

## Project layout

```text
server/
  sources.mjs      Feed catalog and category metadata
  aggregate.mjs    Fetch, filter, normalize, dedupe, score, cache payload
  geo.mjs          Country/city gazetteer and location inference
  index.mjs        Express API, cache, snapshot, static server
src/
  App.tsx          Dashboard state, filtering, layout
  components/      Map, feed, sitrep, sources, drawer, ticker, space watch
  hooks/useEvents.ts
  lib/format.ts
  styles.css
```

## API

| Endpoint | Description |
| --- | --- |
| `GET /api/events` | Full dashboard payload: events, space events, stats, source statuses, meta |
| `GET /api/events?refresh=1` | Force a new collection sweep |
| `GET /api/health` | Service and cache health |

Payloads are cached for three minutes. A last-good snapshot is persisted to `server/.cache/snapshot.json` and served, clearly marked stale, when upstream collection fails.

## Adding or changing sources

Edit `server/sources.mjs`:

```js
{
  id: 'example-feed',
  name: 'Example',
  category: 'geopolitical', // geopolitical | political | cyber | disaster | space
  url: 'https://example.com/feed.xml',
  site: 'https://example.com',
  accent: '#ffb454',
}
```

The collector fetches up to nine recent items per source, filters sports/entertainment noise, removes duplicate headlines, extracts watchlist terms, and infers a location from country and city mentions. USGS and NASA EONET use public JSON adapters and supply exact hazard coordinates. Space-feed items are kept out of the globe filters and routed to the orbital-watch corner.

## Methodology and caveats

VIGIL is a monitoring surface, not an intelligence assessment. It aggregates open-source headlines, excerpts, and hazard feeds from third-party publishers. Text-based location pins are inferred from named places; hazard coordinates come from USGS/EONET but still require source verification. Priority levels are keyword and severity heuristics, not verified assessments. Always corroborate against the linked primary source.

Feed availability, publisher terms, and basemap attribution apply. Map tiles are provided by Esri; see the attribution control on the map.

## License

MIT — see [LICENSE](LICENSE).
