/**
 * Usage: node scripts/check-invariants.ts [--base <git-ref>]
 * Fails if a testable invariant has no test and is not on scripts/invariants-pending.json.
 * With --base, also fails if ids were added to the pending list since that ref (use in CI).
 * Writes nothing; no side effects.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { checkInvariants, parseInvariants, testedIds } from "./invariants.ts";

const PENDING_PATH = "scripts/invariants-pending.json";

function readPending(json: string): string[] {
  const parsed: unknown = JSON.parse(json);
  const list = (parsed as { pending?: unknown }).pending;
  if (!Array.isArray(list) || !list.every((x): x is string => typeof x === "string")) {
    throw new Error(`${PENDING_PATH}: expected {"pending": string[]}`);
  }
  return list;
}

function basePending(ref: string): string[] | undefined {
  try {
    return readPending(
      execFileSync("git", ["show", `${ref}:${PENDING_PATH}`], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }),
    );
  } catch {
    return undefined; // File not on the base yet (first introduction): nothing to compare.
  }
}

const baseIndex = process.argv.indexOf("--base");
const baseRef = baseIndex === -1 ? undefined : process.argv[baseIndex + 1];

const errors = checkInvariants({
  invariants: parseInvariants(readFileSync("docs/INVARIANTS.md", "utf8")),
  tested: testedIds(readdirSync("tests/invariants")),
  pending: readPending(readFileSync(PENDING_PATH, "utf8")),
  basePending: baseRef === undefined ? undefined : basePending(baseRef),
});

if (errors.length > 0) {
  process.stderr.write(`Invariant coverage: ${String(errors.length)} problem(s)\n`);
  for (const error of errors) process.stderr.write(`  ${error}\n`);
  process.exit(1);
}
process.stdout.write("Invariant coverage: ok\n");
