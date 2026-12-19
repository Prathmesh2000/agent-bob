/**
 * Pure logic for the invariant-coverage check (docs/TESTING.md).
 * Every testable INV id in INVARIANTS.md needs tests/invariants/<id>.test.ts, unless it is on the
 * pending list. The pending list may only shrink.
 */
export interface Invariant {
  id: string;
  testable: boolean;
}

/** Reads `- **INV-T1** ...` lines; `(untestable)` right after the id marks it as not testable. */
export function parseInvariants(markdown: string): Invariant[] {
  const found: Invariant[] = [];
  for (const match of markdown.matchAll(/^- \*\*(INV-[A-Z]\d+)\*\*( \(untestable\))?/gm)) {
    found.push({ id: match[1] ?? "", testable: match[2] === undefined });
  }
  return found;
}

/** `INV-T1.test.ts` -> `INV-T1`. Other file names are ignored. */
export function testedIds(fileNames: string[]): string[] {
  return fileNames.flatMap((name) => {
    const match = /^(INV-[A-Z]\d+)\.test\.ts$/.exec(name);
    return match?.[1] === undefined ? [] : [match[1]];
  });
}

export interface CheckInput {
  invariants: Invariant[];
  tested: string[];
  pending: string[];
  /** Pending list on the base branch. When given, ids may not be added to it. */
  basePending?: string[] | undefined;
}

/** Returns one short message per problem; empty means the check passes. */
export function checkInvariants(input: CheckInput): string[] {
  const errors: string[] = [];
  const testable = new Set(input.invariants.filter((i) => i.testable).map((i) => i.id));
  const known = new Set(input.invariants.map((i) => i.id));
  const tested = new Set(input.tested);
  const pending = new Set(input.pending);

  for (const id of [...testable].sort()) {
    if (!tested.has(id) && !pending.has(id)) {
      errors.push(
        `${id}: no tests/invariants/${id}.test.ts (add the test, or mark it (untestable))`,
      );
    }
  }
  for (const id of [...pending].sort()) {
    if (!testable.has(id)) {
      errors.push(`${id}: on the pending list but not a testable invariant; remove it`);
    } else if (tested.has(id)) {
      errors.push(`${id}: has a test now; remove it from the pending list`);
    }
  }
  for (const id of [...tested].sort()) {
    if (!known.has(id)) {
      errors.push(`${id}: test file exists but the id is not in INVARIANTS.md`);
    }
  }
  if (input.basePending !== undefined) {
    const base = new Set(input.basePending);
    for (const id of [...pending].sort()) {
      if (!base.has(id)) {
        errors.push(`${id}: added to the pending list; it may only shrink`);
      }
    }
  }
  return errors;
}
