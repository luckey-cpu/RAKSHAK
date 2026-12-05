export type RealtimeEventType =
  | 'connected'
  | 'report:created'
  | 'report:updated'
  | 'report:escalated'
  | 'community:upvoted'
  | 'alert:created'
  | 'sos:triggered'
  | 'task:updated'
  | 'volunteer:registered';

export interface RealtimeEvent {
  type: RealtimeEventType;
  timestamp: string;
  payload: Record<string, unknown>;
}

type Listener = (event: RealtimeEvent) => void;

const globalForBus = globalThis as unknown as {
  __rakshakListeners?: Set<Listener>;
  __rakshakRecentEvents?: RealtimeEvent[];
};

const listeners = globalForBus.__rakshakListeners ?? new Set<Listener>();
globalForBus.__rakshakListeners = listeners;

const recentEvents = globalForBus.__rakshakRecentEvents ?? [];
globalForBus.__rakshakRecentEvents = recentEvents;

export function emitRealtimeEvent(
  type: RealtimeEventType,
  payload: Record<string, unknown>
): RealtimeEvent {
  const event: RealtimeEvent = {
    type,
    timestamp: new Date().toISOString(),
    payload
  };

  recentEvents.unshift(event);
  if (recentEvents.length > 30) {
    recentEvents.length = 30;
  }

  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      // Ignore individual broken SSE subscriber streams
    }
  }

  return event;
}

export function getRecentRealtimeEvents(): RealtimeEvent[] {
  return recentEvents.slice(0, 15);
}

export function subscribeRealtimeEvents(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
