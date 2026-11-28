import { useCallback, useEffect, useRef, useState } from 'react';
import type { EventsResponse } from '../types';

interface UseEventsResult {
  data: EventsResponse | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => void;
}

export function useEvents(): UseEventsResult {
  const [data, setData] = useState<EventsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const dataRef = useRef<EventsResponse | null>(null);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const load = useCallback(async (force = false) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    if (force) setRefreshing(true);
    try {
      const response = await fetch(`/api/events${force ? '?refresh=1' : ''}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`Source mesh returned ${response.status}`);
      }
      const payload = (await response.json()) as EventsResponse;
      if (!Array.isArray(payload.events)) throw new Error('Malformed intelligence payload');
      setData(payload);
      setError(null);
    } catch (fetchError) {
      if (fetchError instanceof DOMException && fetchError.name === 'AbortError') return;
      const message = fetchError instanceof Error ? fetchError.message : 'Unable to reach source mesh';
      setError(message);
    } finally {
      if (requestRef.current === controller) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    load();
    return () => requestRef.current?.abort();
  }, [load]);

  useEffect(() => {
    if (!data) return;
    const next = new Date(data.meta.nextRefreshAt).getTime();
    const delay = Math.max(8_000, next - Date.now() + 1_500);
    const timer = window.setTimeout(() => load(), delay);
    return () => window.clearTimeout(timer);
  }, [data, load]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      const current = dataRef.current;
      if (!current) return;
      const next = new Date(current.meta.nextRefreshAt).getTime();
      if (Date.now() > next) load();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [load]);

  return {
    data,
    loading,
    refreshing,
    error,
    refresh: () => load(true),
  };
}

export function useClock(intervalMs = 1_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}
