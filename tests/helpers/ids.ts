/** Deterministic, readable ids for tests: `org-1`, `org-2`, ... Never use random ids in tests. */
export function createIdGen(): (prefix: string) => string {
  const counters = new Map<string, number>();
  return (prefix) => {
    const next = (counters.get(prefix) ?? 0) + 1;
    counters.set(prefix, next);
    return `${prefix}-${String(next)}`;
  };
}
