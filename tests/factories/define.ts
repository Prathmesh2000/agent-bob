/**
 * Minimal factory: defaults are a function of a per-factory sequence number, so values are
 * unique and deterministic. Domain factories (org, project, ...) are built on this from M1 on.
 * Tests use factories, not hand-built rows (docs/TESTING.md).
 */
export function defineFactory<T extends object>(
  defaults: (n: number) => T,
): (overrides?: Partial<T>) => T {
  let n = 0;
  return (overrides) => {
    n += 1;
    return { ...defaults(n), ...overrides };
  };
}
