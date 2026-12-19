import { createHash } from "node:crypto";
import { join } from "node:path";
import { loadMigrations, migrate } from "@atm/core/db/migrate.js";
import pg from "pg";
import { inject } from "vitest";

const MIGRATIONS_DIR = join(import.meta.dirname, "../../db/migrations");

export type DbRole = "atm_migrate" | "atm_app" | "atm_retention";

export interface TestDb {
  /** Superuser pool whose search_path is the isolated schema. Use for setup and assertions. */
  pool: pg.Pool;
  schema: string;
  /** Runs `fn` on a connection that has done SET ROLE (RLS and grants apply as in production). */
  asRole<T>(role: DbRole, fn: (client: pg.PoolClient) => Promise<T>): Promise<T>;
  /** Drops the schema and closes connections. Call in afterAll. */
  close(): Promise<void>;
}

/** True when a test database is available (false only with ATM_SKIP_DB_TESTS=1). */
export function databaseAvailable(): boolean {
  return inject("databaseUrl") !== "";
}

/**
 * One isolated schema per test file, so files run in parallel without interfering. The schema is
 * owned by atm_migrate and the real migrations in db/migrations are applied as that role.
 * The name derives from the file path: stable across runs, distinct across files.
 */
export async function createTestDb(testFile: string): Promise<TestDb> {
  const url = inject("databaseUrl");
  if (url === "") {
    throw new Error(
      "Database tests are skipped (ATM_SKIP_DB_TESTS=1); guard with databaseAvailable().",
    );
  }

  const schema = `t_${createHash("sha1").update(testFile).digest("hex").slice(0, 16)}`;

  const setup = new pg.Client({ connectionString: url, options: `-c search_path=${schema}` });
  await setup.connect();
  try {
    await setup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await setup.query(`CREATE SCHEMA ${schema} AUTHORIZATION atm_migrate`);
    await setup.query("SET ROLE atm_migrate");
    await migrate(setup, loadMigrations(MIGRATIONS_DIR));
    await setup.query("RESET ROLE");
  } finally {
    await setup.end();
  }

  const pool = new pg.Pool({ connectionString: url, options: `-c search_path=${schema}` });
  return {
    pool,
    schema,
    asRole: async (role, fn) => {
      const client = await pool.connect();
      try {
        await client.query(`SET ROLE ${role}`);
        return await fn(client);
      } finally {
        await client.query("RESET ROLE");
        client.release();
      }
    },
    close: async () => {
      await pool.end();
      const cleanup = new pg.Pool({ connectionString: url, max: 1 });
      try {
        await cleanup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      } finally {
        await cleanup.end();
      }
    },
  };
}
