import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promises as fs } from 'node:fs';
import { aggregateFeeds, CACHE_TTL_MS } from './aggregate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SNAPSHOT_DIR = path.join(__dirname, '.cache');
const SNAPSHOT_FILE = path.join(SNAPSHOT_DIR, 'snapshot.json');
const PORT = Number(process.env.PORT || 8799);
const HOST = process.env.HOST || '0.0.0.0';

let cache = null;
let inflight = null;
let lastRefreshError = null;

function cacheMeta(entry) {
  const now = Date.now();
  const age = entry ? now - new Date(entry.fetchedAt).getTime() : 0;
  const stale = Boolean(entry.stale) || age > CACHE_TTL_MS;
  const nextRefreshAt = stale
    ? Math.max(entry.expiresAt, now + 30_000)
    : entry.expiresAt;
  return {
    ...entry.data.meta,
    stale,
    cacheAgeMs: Math.max(0, age),
    nextRefreshAt: new Date(nextRefreshAt).toISOString(),
    lastRefreshError,
  };
}

function responsePayload(entry) {
  const counts = entry.data.stats?.counts ?? {};
  return {
    ...entry.data,
    spaceEvents: entry.data.spaceEvents ?? [],
    stats: {
      ...entry.data.stats,
      counts: {
        geopolitical: counts.geopolitical ?? 0,
        political: counts.political ?? 0,
        cyber: counts.cyber ?? 0,
        disaster: counts.disaster ?? 0,
      },
    },
    meta: cacheMeta(entry),
  };
}

async function loadSnapshot() {
  try {
    const raw = await fs.readFile(SNAPSHOT_FILE, 'utf8');
    const data = JSON.parse(raw);
    if (!Array.isArray(data.events) || data.events.length === 0) return;
    cache = {
      data,
      fetchedAt: data.meta?.generatedAt ?? new Date().toISOString(),
      // Expire immediately so the first API request joins the startup refresh
      // instead of serving a stale snapshot for a full cache cycle.
      expiresAt: 0,
      stale: true,
    };
    console.log(`[cache] loaded ${data.events.length} events from snapshot`);
  } catch {
    // A cold start with no snapshot is expected.
  }
}

async function persistSnapshot(data) {
  if (!data?.events || data.events.length < 20) return;
  try {
    await fs.mkdir(SNAPSHOT_DIR, { recursive: true });
    const temp = `${SNAPSHOT_FILE}.tmp`;
    await fs.writeFile(temp, JSON.stringify(data), 'utf8');
    await fs.rename(temp, SNAPSHOT_FILE);
  } catch (error) {
    console.warn('[cache] snapshot write failed:', error?.message || error);
  }
}

async function refresh(force = false) {
  if (!force && cache && cache.expiresAt > Date.now()) return cache;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const data = await aggregateFeeds();
      if (data.events.length < 10) {
        if (cache) {
          cache.stale = true;
          lastRefreshError = 'Upstream sources returned too few items; serving last good snapshot.';
          return cache;
        }
        throw new Error('No usable items returned by the source mesh.');
      }
      cache = {
        data,
        fetchedAt: data.meta.generatedAt,
        expiresAt: Date.now() + CACHE_TTL_MS,
        stale: false,
      };
      lastRefreshError = null;
      await persistSnapshot(data);
      console.log(
        `[refresh] ${data.events.length} events | ${data.meta.sourcesOnline}/${data.meta.sourcesTotal} sources | ${data.meta.fetchDurationMs}ms`,
      );
      return cache;
    } catch (error) {
      lastRefreshError = String(error?.message || error);
      console.error('[refresh] failed:', lastRefreshError);
      if (cache) {
        cache.stale = true;
        return cache;
      }
      throw error;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

const app = express();
app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'vigil-osint',
    cachedEvents: cache?.data?.events?.length ?? 0,
    lastRefresh: cache?.fetchedAt ?? null,
    time: new Date().toISOString(),
  });
});

app.get('/api/events', async (req, res) => {
  try {
    const force = req.query.refresh === '1';
    const entry = await refresh(force);
    res.set('Cache-Control', 'no-store');
    res.json(responsePayload(entry));
  } catch (error) {
    res.status(503).json({
      error: 'Intelligence sources are temporarily unavailable.',
      detail: String(error?.message || error),
    });
  }
});

const dist = path.join(ROOT, 'dist');
app.use(express.static(dist, { maxAge: '1h', index: false }));

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  return res.sendFile(path.join(dist, 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.use((error, _req, res, _next) => {
  console.error('[server]', error);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, HOST, async () => {
  console.log(`[vigil] listening on http://localhost:${PORT}`);
  await loadSnapshot();
  refresh().catch(() => {
    console.log('[vigil] initial refresh unavailable; waiting for retry.');
  });
});
