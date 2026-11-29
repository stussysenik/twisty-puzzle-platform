export type SessionSize = number | readonly [number, number, number];

export interface StoredSession {
  readonly id: string;
  readonly puzzleId: string;
  readonly size?: SessionSize;
  readonly state: string;
  readonly history: readonly string[];
}

export interface SessionStore {
  create(session: StoredSession): string;
  get(id: string): StoredSession | undefined;
  readonly capacity: number;
  readonly size: number;
}

export function createMemoryStore(capacity = 1000): SessionStore {
  const sessions = new Map<string, StoredSession>();
  return {
    capacity,
    get size() {
      return sessions.size;
    },
    create(session) {
      if (sessions.has(session.id)) {
        sessions.delete(session.id);
      } else if (sessions.size >= capacity) {
        const oldest = sessions.keys().next();
        if (!oldest.done) {
          sessions.delete(oldest.value);
        }
      }
      sessions.set(session.id, session);
      return session.id;
    },
    get(id) {
      return sessions.get(id);
    }
  };
}
