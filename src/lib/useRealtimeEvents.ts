'use client';

import { useEffect, useRef, useState } from 'react';
import type { RealtimeEvent } from './realtime';

export function useRealtimeEvents(onEvent?: (event: RealtimeEvent) => void) {
  const [connected, setConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<RealtimeEvent | null>(null);
  const callbackRef = useRef(onEvent);

  useEffect(() => {
    callbackRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    if (typeof EventSource === 'undefined') return;
    const source = new EventSource('/api/events');

    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);
    source.onmessage = (msg) => {
      try {
        const parsed = JSON.parse(msg.data) as RealtimeEvent;
        setConnected(true);
        setLastEvent(parsed);
        callbackRef.current?.(parsed);
      } catch {
        // Ignore malformed SSE payload
      }
    };

    return () => {
      source.close();
    };
  }, []);

  return { connected, lastEvent };
}
