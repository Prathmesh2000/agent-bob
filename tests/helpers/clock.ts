/** Deterministic clock for tests. Never read the real time in a test (TESTING.md). */
export interface FakeClock {
  now(): Date;
  advance(ms: number): void;
}

export function createFakeClock(start: string = "2026-01-01T00:00:00.000Z"): FakeClock {
  let current = new Date(start).getTime();
  return {
    now: () => new Date(current),
    advance: (ms) => {
      current += ms;
    },
  };
}
