export type MainCategory = 'geopolitical' | 'political' | 'cyber' | 'disaster';
export type Category = MainCategory | 'space';
export type CategoryFilter = 'all' | MainCategory;
export type Priority = 'high' | 'elevated' | 'normal';
export type RailTab = 'feed' | 'sitrep' | 'sources';

export interface EventLocation {
  city: string | null;
  country: string;
  countryCode: string;
  region: string;
  label: string;
  precision: 'city' | 'country' | 'coordinate';
  lat: number;
  lon: number;
}

export interface SourceRef {
  id: string;
  name: string;
  site: string;
  accent: string;
}

export interface OsintEvent {
  id: string;
  title: string;
  summary: string;
  link: string;
  publishedAt: string;
  category: Category;
  categoryLabel: string;
  source: SourceRef;
  location: EventLocation | null;
  region: string;
  priority: Priority;
  tags: string[];
}

export interface Stats {
  generatedAt: string;
  counts: Record<MainCategory, number>;
  regions: Record<string, number>;
  located: number;
  unlocated: number;
  highPriority: number;
  last24h: number;
  lastHour: number;
}

export interface SourceStatus {
  id: string;
  name: string;
  category: Category;
  site: string;
  status: 'ok' | 'error';
  itemCount: number;
  latencyMs: number;
  fetchedAt: string;
  error: string | null;
}

export interface Meta {
  generatedAt: string;
  fetchDurationMs: number;
  sourcesTotal: number;
  sourcesOnline: number;
  itemsPerSource: number;
  stale: boolean;
  cacheAgeMs: number;
  nextRefreshAt: string;
  lastRefreshError: string | null;
}

export interface EventsResponse {
  events: OsintEvent[];
  spaceEvents: OsintEvent[];
  stats: Stats;
  statuses: SourceStatus[];
  meta: Meta;
}

export const CATEGORY_META: Record<
  Category,
  { label: string; short: string; color: string; css: string }
> = {
  geopolitical: {
    label: 'Geopolitical',
    short: 'GEO',
    color: '#ffb454',
    css: 'geopolitical',
  },
  political: {
    label: 'Political',
    short: 'POL',
    color: '#66b7ff',
    css: 'political',
  },
  cyber: {
    label: 'Cyber',
    short: 'CYB',
    color: '#ff5f72',
    css: 'cyber',
  },
  disaster: {
    label: 'Natural hazard',
    short: 'DIS',
    color: '#ff7a45',
    css: 'disaster',
  },
  space: {
    label: 'Space',
    short: 'SPC',
    color: '#b79cff',
    css: 'space',
  },
};

export const MAIN_CATEGORIES: MainCategory[] = [
  'geopolitical',
  'political',
  'cyber',
  'disaster',
];

export const REGIONS = [
  'Africa',
  'Asia-Pacific',
  'Central Asia',
  'Europe',
  'Latin America',
  'Middle East',
  'North America',
  'South Asia',
];
