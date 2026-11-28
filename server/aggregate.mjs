import crypto from 'node:crypto';
import Parser from 'rss-parser';
import { SOURCES, CATEGORY_META, MAIN_CATEGORIES } from './sources.mjs';
import { inferCoordinateRegion, resolveLocation } from './geo.mjs';

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent': 'VIGIL-OSINT/1.0 (+open-source news dashboard)',
    Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
  },
});

const ITEMS_PER_SOURCE = 9;
const FETCH_TIMEOUT_MS = 14000;
const MAX_EVENTS = 260;
const MAX_SPACE_EVENTS = 12;
const DAY_MS = 24 * 60 * 60 * 1000;
const SPACE_CATEGORY = 'space';

const HAZARD_CATEGORIES = new Set([
  'wildfires',
  'severeStorms',
  'volcanoes',
  'floods',
  'drought',
  'landslides',
  'temperatureExtremes',
]);

const PRIORITY_TERMS = {
  cyber: [
    'actively exploited', 'zero-day', 'zero day', 'critical vulnerability', 'ransomware',
    'nation-state', 'data breach', 'emergency directive', 'supply chain attack',
    'mass exploitation', 'cvss 10', 'cvss 9', 'remote code execution', 'backdoor',
    'wiper', 'credential theft', 'compromised', 'hack', 'cyberattack', 'cyber attack',
  ],
  geopolitical: [
    'airstrike', 'air strike', 'missile', 'drone attack', 'invasion', 'military operation',
    'ceasefire', 'nuclear', 'coup', 'hostage', 'killed', 'offensive', 'strikes',
    'border clash', 'mobilization', 'blockade', 'assassination', 'war', 'attack',
  ],
  political: [
    'impeachment', 'indictment', 'assassination', 'shutdown', 'resigns', 'election',
    'coup', 'emergency powers', 'martial law', 'sanctions', 'executive order',
    'no-confidence', 'referendum', 'protest', 'crackdown',
  ],
  disaster: [
    'earthquake', 'tsunami', 'wildfire', 'hurricane', 'typhoon', 'flood', 'volcano',
    'evacuation', 'state of emergency', 'landslide', 'drought', 'magnitude',
  ],
};

const WATCHLIST = [
  'Russia', 'Ukraine', 'China', 'Taiwan', 'Iran', 'Israel', 'Gaza', 'NATO', 'sanctions',
  'ceasefire', 'election', 'nuclear', 'drone', 'ransomware', 'zero-day', 'breach',
  'critical infrastructure', 'supply chain', 'AI', 'election interference', 'Niger',
  'Sudan', 'Sahel', 'Red Sea', 'South China Sea', 'semiconductor', 'energy',
  'earthquake', 'wildfire', 'flood', 'hurricane',
];

const EXCLUDED_PATH_RE = /\/(?:sport|sports|football|basketball|cricket|tennis|golf|olympics?|entertainment|celebrity|celebrities|arts?|music|movies?|travel|lifestyle|fashion)\//i;
const EXCLUDED_CATEGORIES = new Set([
  'sport', 'sports', 'football', 'basketball', 'cricket', 'tennis', 'golf',
  'olympics', 'olympic', 'entertainment', 'celebrity', 'celebrities', 'arts',
  'music', 'movies', 'movie', 'travel', 'lifestyle', 'fashion',
]);
const EXCLUDED_TITLE_RE = /\b(?:premier league|champions league|europa league|world cup|super bowl|grand slam|wimbledon|formula 1|nba|nfl|mlb|nhl|ufc|fifa|uefa|ashe?s|ipl|la liga|serie a|bundesliga|manchester united|brentford|real madrid|fc barcelona|bayern munich|juventus|paris saint-germain|mo salah|ronaldo|messi|doncic|lebron|wrestler|footballer|basketball player|tennis star|golf star|film star|movie star|cinema star|actors?|actress(?:es)?|singers?|rappers?|album release|box office|music festival|fashion week|celebrity|royal wedding|eurovision)\b/i;

function categoryText(category) {
  if (typeof category === 'string') return category;
  if (category && typeof category === 'object') {
    return category._ ?? category['#text'] ?? category.name ?? '';
  }
  return '';
}

function isExcludedItem(item) {
  const link = String(item.link || '');
  if (EXCLUDED_PATH_RE.test(link)) return true;
  const categories = Array.isArray(item.categories) ? item.categories : [];
  if (
    categories.some((category) =>
      EXCLUDED_CATEGORIES.has(String(categoryText(category)).toLowerCase().trim()),
    )
  ) {
    return true;
  }
  const title = stripHtml(item.title || '');
  if (/^apod:|astronomy picture of the day/i.test(title)) return true;
  return EXCLUDED_TITLE_RE.test(title);
}

function stripHtml(value = '') {
  return String(value)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(parseInt(code, 10)))
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(value, max = 360) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > max * 0.65 ? lastSpace : max).trim()}…`;
}

function stableId(value) {
  return crypto.createHash('sha1').update(value).digest('hex').slice(0, 14);
}

function titleKey(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .slice(0, 95);
}

function safeUrl(value, base) {
  try {
    const url = new URL(value, base);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function parseDate(item, fallback) {
  const raw = item.isoDate || item.pubDate || item.date || item.updated;
  const date = raw ? new Date(raw) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : fallback.toISOString();
}

function scorePriority(title, summary, category) {
  const haystackTitle = ` ${title.toLowerCase()} `;
  const haystack = ` ${summary.toLowerCase()} `;
  let score = 0;
  for (const term of PRIORITY_TERMS[category] ?? []) {
    if (haystackTitle.includes(term)) score += 2.5;
    else if (haystack.includes(term)) score += 0.8;
  }
  return score >= 3 ? 'high' : score >= 1.2 ? 'elevated' : 'normal';
}

function extractTags(title, summary) {
  const haystack = `${title} ${summary}`.toLowerCase();
  return WATCHLIST.filter((term) => haystack.includes(term.toLowerCase())).slice(0, 4);
}

function createEvent({
  id,
  title,
  summary,
  link,
  publishedAt,
  source,
  location = null,
  priority = 'normal',
  tags = [],
}) {
  return {
    id: id ?? stableId(`${link}|${title}`),
    title,
    summary: truncate(summary, 420),
    link,
    publishedAt,
    category: source.category,
    categoryLabel: CATEGORY_META[source.category].label,
    source: {
      id: source.id,
      name: source.name,
      site: source.site,
      accent: source.accent,
    },
    location,
    region: location?.region ?? (source.category === SPACE_CATEGORY ? 'Space' : 'Global'),
    priority,
    tags: [...new Set(tags)].slice(0, 5),
  };
}

function normalizeItem(item, source, fallbackDate) {
  const title = stripHtml(item.title || '');
  const link = safeUrl(item.link || item.guid || '', source.site);
  if (!title || !link) return null;

  const rawSummary = stripHtml(
    item.contentSnippet || item.summary || item.content || item.description || item['content:encoded'] || '',
  );
  const summary = truncate(rawSummary, 420);
  const publishedAt = parseDate(item, fallbackDate);
  const id = stableId(`${link}|${title}`);
  const location = source.category === SPACE_CATEGORY ? null : resolveLocation(title, summary, id);

  return createEvent({
    id,
    title,
    summary,
    link,
    publishedAt,
    source,
    location,
    priority: scorePriority(title, summary, source.category),
    tags: extractTags(title, summary),
  });
}

function coordinateLocation({ title, summary, label, lat, lon, id }) {
  const resolved = resolveLocation(title, `${summary} ${label}`, id);
  const inferred = inferCoordinateRegion(lat, lon);
  return {
    city: resolved?.city ?? null,
    country: resolved?.country ?? inferred.country ?? 'Approximate fix',
    countryCode: resolved?.countryCode ?? inferred.countryCode ?? '',
    region: resolved?.region ?? inferred.region,
    label: label || resolved?.label || 'Approximate coordinates',
    precision: 'coordinate',
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
  };
}

async function fetchRssItems(source, signal) {
  const response = await fetch(source.url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
      Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    redirect: 'follow',
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = await response.text();
  const feed = await parser.parseString(xml);
  const fallbackDate = new Date();
  return (feed.items || [])
    .filter((item) => !isExcludedItem(item))
    .slice(0, source.limit ?? ITEMS_PER_SOURCE)
    .map((item) => normalizeItem(item, source, fallbackDate))
    .filter(Boolean);
}

async function fetchUsgsItems(source, signal) {
  const response = await fetch(source.url, {
    headers: {
      'User-Agent': 'VIGIL-OSINT/1.0 (+open-source news dashboard)',
      Accept: 'application/geo+json, application/json',
    },
    redirect: 'follow',
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const fallbackDate = new Date();

  return (data.features || [])
    .slice(0, source.limit ?? ITEMS_PER_SOURCE)
    .map((feature) => {
      const properties = feature.properties || {};
      const coordinates = feature.geometry?.coordinates;
      if (!Array.isArray(coordinates) || coordinates.length < 2) return null;
      const [lon, lat, depth] = coordinates;
      const magnitude = Number(properties.mag);
      const title = stripHtml(properties.title || `M ${magnitude.toFixed(1)} earthquake`);
      const place = stripHtml(properties.place || '');
      const tsunami = Number(properties.tsunami) === 1;
      const alert = String(properties.alert || '').toLowerCase();
      const id = stableId(`usgs|${feature.id || properties.url || title}`);
      const link = safeUrl(properties.url || '', source.site);
      if (!title || !link) return null;

      const summaryParts = [
        Number.isFinite(magnitude) ? `Magnitude ${magnitude.toFixed(1)} earthquake` : 'Earthquake',
        Number.isFinite(depth) ? `at ${Number(depth).toFixed(1)} km depth` : null,
        place ? `near ${place}` : null,
        tsunami ? 'A tsunami flag was issued for this event' : null,
        alert ? `USGS PAGER alert level: ${alert}` : null,
      ].filter(Boolean);

      let priority = 'normal';
      if (tsunami || magnitude >= 6 || alert === 'red' || alert === 'orange') priority = 'high';
      else if (magnitude >= 5 || alert === 'yellow') priority = 'elevated';

      const tags = ['earthquake'];
      if (Number.isFinite(magnitude)) tags.push(`magnitude ${magnitude.toFixed(1)}`);
      if (tsunami) tags.push('tsunami');
      if (alert) tags.push(`pager ${alert}`);

      return createEvent({
        id,
        title,
        summary: `${summaryParts.join('. ')}.`,
        link,
        publishedAt: new Date(properties.time || fallbackDate).toISOString(),
        source,
        location: coordinateLocation({ title, summary: summaryParts.join('. '), label: place, lat, lon, id }),
        priority,
        tags,
      });
    })
    .filter(Boolean);
}

async function fetchEonetItems(source, signal) {
  const response = await fetch(source.url, {
    headers: {
      'User-Agent': 'VIGIL-OSINT/1.0 (+open-source news dashboard)',
      Accept: 'application/json',
    },
    redirect: 'follow',
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const horizon = Date.now() - 14 * DAY_MS;

  return (data.events || [])
    .map((rawEvent) => {
      const categories = (rawEvent.categories || []).filter((category) =>
        HAZARD_CATEGORIES.has(category.id),
      );
      if (!categories.length) return null;

      const geometry = [...(rawEvent.geometry || [])]
        .filter((point) => point.type === 'Point' && Array.isArray(point.coordinates))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      if (!geometry) return null;

      const timestamp = new Date(geometry.date).getTime();
      if (!Number.isFinite(timestamp) || timestamp < horizon) return null;

      const [lon, lat] = geometry.coordinates;
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      const title = stripHtml(rawEvent.title || categories[0].title);
      if (/\bprescribed fire\b|\brx[- ]/i.test(title)) return null;
      const category = categories[0];
      const sourceUrl = (rawEvent.sources || [])
        .map((entry) => safeUrl(entry.url || '', source.site))
        .find(Boolean);
      const link = sourceUrl || safeUrl(rawEvent.link || '', source.site) || source.site;
      const id = stableId(`eonet|${rawEvent.id}|${geometry.date}`);
      const description = stripHtml(rawEvent.description || '');
      const magnitude = Number(geometry.magnitudeValue);
      const magnitudeText = Number.isFinite(magnitude)
        ? `${magnitude.toLocaleString('en-US')} ${geometry.magnitudeUnit || ''}`.trim()
        : '';

      let priority = 'normal';
      if (['severeStorms', 'volcanoes', 'floods'].includes(category.id)) priority = 'elevated';
      if (category.id === 'wildfires' && geometry.magnitudeUnit === 'acres' && magnitude >= 2000) {
        priority = 'elevated';
      }

      const tags = [category.title.toLowerCase(), 'natural hazard'];
      if (category.id === 'wildfires') tags.push('wildfire');
      if (category.id === 'floods') tags.push('flood');
      if (category.id === 'severeStorms') tags.push('storm');

      return createEvent({
        id,
        title,
        summary: [category.title, description, magnitudeText].filter(Boolean).join(' · '),
        link,
        publishedAt: new Date(timestamp).toISOString(),
        source,
        location: coordinateLocation({
          title,
          summary: description,
          label: title,
          lat,
          lon,
          id,
        }),
        priority,
        tags,
      });
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, source.limit ?? ITEMS_PER_SOURCE);
}

async function fetchSource(source) {
  const started = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const items =
      source.kind === 'usgs'
        ? await fetchUsgsItems(source, controller.signal)
        : source.kind === 'eonet'
          ? await fetchEonetItems(source, controller.signal)
          : await fetchRssItems(source, controller.signal);

    return {
      source,
      items,
      status: 'ok',
      latencyMs: Date.now() - started,
      fetchedAt: new Date().toISOString(),
      error: null,
    };
  } catch (error) {
    return {
      source,
      items: [],
      status: 'error',
      latencyMs: Date.now() - started,
      fetchedAt: new Date().toISOString(),
      error: error?.name === 'AbortError' ? 'Request timed out' : String(error?.message || error),
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function mapWithConcurrency(items, concurrency, mapper) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

function dedupe(events) {
  const seenTitles = new Set();
  const seenLinks = new Set();
  const output = [];

  for (const event of events) {
    const key = titleKey(event.title);
    const linkKey = event.link.replace(/[?#].*$/, '').replace(/\/$/, '');
    if (!key || seenTitles.has(key) || seenLinks.has(linkKey)) continue;
    seenTitles.add(key);
    seenLinks.add(linkKey);
    output.push(event);
  }
  return output;
}

function summarize(payload, statuses, generatedAt) {
  const events = payload;
  const counts = Object.fromEntries(MAIN_CATEGORIES.map((category) => [category, 0]));
  const regions = {};
  let located = 0;
  let high = 0;
  let last24h = 0;
  let lastHour = 0;
  const now = Date.now();

  for (const event of events) {
    counts[event.category] = (counts[event.category] ?? 0) + 1;
    if (event.location) {
      located += 1;
      regions[event.location.region] = (regions[event.location.region] ?? 0) + 1;
    }
    if (event.priority === 'high') high += 1;
    const age = now - new Date(event.publishedAt).getTime();
    if (age <= DAY_MS) last24h += 1;
    if (age <= 60 * 60 * 1000) lastHour += 1;
  }

  return {
    generatedAt,
    counts,
    regions,
    located,
    unlocated: events.length - located,
    highPriority: high,
    last24h,
    lastHour,
  };
}

export async function aggregateFeeds() {
  const started = Date.now();
  const results = await mapWithConcurrency(SOURCES, 8, fetchSource);

  const statuses = results.map((result) => ({
    id: result.source.id,
    name: result.source.name,
    category: result.source.category,
    site: result.source.site,
    status: result.status,
    itemCount: result.items.length,
    latencyMs: result.latencyMs,
    fetchedAt: result.fetchedAt,
    error: result.error,
  }));

  const mainResults = results.filter((result) => result.source.category !== SPACE_CATEGORY);
  const spaceResults = results.filter((result) => result.source.category === SPACE_CATEGORY);
  const allItems = mainResults
    .flatMap((result) => result.items)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  const allSpaceItems = spaceResults
    .flatMap((result) => result.items)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  const events = dedupe(allItems).slice(0, MAX_EVENTS);
  const spaceEvents = dedupe(allSpaceItems).slice(0, MAX_SPACE_EVENTS);
  const generatedAt = new Date().toISOString();
  const stats = summarize(events, statuses, generatedAt);

  return {
    events,
    spaceEvents,
    stats,
    statuses,
    meta: {
      generatedAt,
      fetchDurationMs: Date.now() - started,
      sourcesTotal: statuses.length,
      sourcesOnline: statuses.filter((status) => status.status === 'ok').length,
      itemsPerSource: ITEMS_PER_SOURCE,
      stale: false,
    },
  };
}

export const CACHE_TTL_MS = 3 * 60 * 1000;
