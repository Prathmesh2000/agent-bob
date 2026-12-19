/**
 * Forward-only SQL migration runner. No dependencies, so scripts and tests can run it directly.
 * Files: db/migrations/NNNN_name.sql, applied in number order, each in its own transaction.
 * Applied files are recorded with a checksum; editing an applied file, a file that disappeared,
 * or a new file numbered below an applied one are all errors (fail closed).
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface Migration {
  name: string;
  number: number;
  sql: string;
  checksum: string;
}

/** The part of a Postgres client the runner needs (satisfied by `pg.Client`). */
export interface SqlClient {
  query(text: string, params?: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
}

const FILE_NAME = /^(\d{4})_([a-z0-9_]+)\.sql$/;

/** Line endings are normalized so a Windows checkout does not change the checksum. */
export function checksum(sql: string): string {
  return createHash("sha256").update(sql.replace(/\r\n/g, "\n")).digest("hex");
}

export function toMigration(name: string, sql: string): Migration {
  const match = FILE_NAME.exec(name);
  if (match?.[1] === undefined) {
    throw new Error(`Bad migration file name "${name}": expected NNNN_snake_case.sql`);
  }
  return { name, number: Number(match[1]), sql, checksum: checksum(sql) };
}

/** Reads `*.sql` files from a directory; other files are ignored. Number order, no duplicates. */
export function loadMigrations(dir: string): Migration[] {
  const migrations = readdirSync(dir)
    .filter((file) => file.endsWith(".sql"))
    .map((file) => toMigration(file, readFileSync(join(dir, file), "utf8")))
    .sort((a, b) => a.number - b.number);
  for (let i = 1; i < migrations.length; i += 1) {
    const [prev, next] = [migrations[i - 1], migrations[i]];
    if (prev !== undefined && next !== undefined && prev.number === next.number) {
      throw new Error(
        `Duplicate migration number ${String(next.number)}: ${prev.name}, ${next.name}`,
      );
    }
  }
  return migrations;
}

/** Applies pending migrations in the client's current schema. Returns the names applied. */
export async function migrate(client: SqlClient, migrations: Migration[]): Promise<string[]> {
  const schemaRow = (await client.query("SELECT current_schema() AS schema")).rows[0];
  const lockKey = `atm_migrate:${String(schemaRow?.["schema"])}`;
  await client.query("SELECT pg_advisory_lock(hashtext($1))", [lockKey]);
  try {
    await client.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
         name text PRIMARY KEY,
         checksum text NOT NULL,
         applied_at timestamptz NOT NULL DEFAULT now())`,
    );
    const recorded = (await client.query("SELECT name, checksum FROM schema_migrations")).rows;
    const applied = new Map(recorded.map((r) => [String(r["name"]), String(r["checksum"])]));
    const known = new Map(migrations.map((m) => [m.name, m]));

    for (const [name, sum] of applied) {
      const file = known.get(name);
      if (file === undefined)
        throw new Error(`Applied migration ${name} is missing from the files`);
      if (file.checksum !== sum)
        throw new Error(`Migration ${name} was modified after it was applied`);
    }

    const lastApplied = Math.max(0, ...[...applied.keys()].map((n) => known.get(n)?.number ?? 0));
    const pending = migrations.filter((m) => !applied.has(m.name));
    for (const m of pending) {
      if (m.number < lastApplied) {
        throw new Error(`Migration ${m.name} is numbered below an applied migration; renumber it`);
      }
    }

    for (const m of pending) {
      await client.query("BEGIN");
      try {
        await client.query(m.sql);
        await client.query("INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)", [
          m.name,
          m.checksum,
        ]);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw new Error(`Migration ${m.name} failed`, { cause: error });
      }
    }
    return pending.map((m) => m.name);
  } finally {
    await client.query("SELECT pg_advisory_unlock(hashtext($1))", [lockKey]);
  }
}
