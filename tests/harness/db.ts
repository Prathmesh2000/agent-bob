import { createHash } from "node:crypto";
import pg from "pg";
import { inject } from "vitest";

export interface TestDb {
  /** Pool whose search_path is the isolated schema. */
  pool: pg.Pool;
  schema: string;
  /** Drops the schema and closes connections. Call in afterAll. */
  close(): Promise<void>;
}

/** True when a test database is available (false only with ATM_SKIP_DB_TESTS=1). */
export function databaseAvailable(): boolean {
  return inject("databaseUrl") !== "";
}

/**
 * One isolated schema per test file, so files run in parallel without interfering.
 * The name derives from the file path: stable across runs, distinct across files.
 * Roles (app, migrate, retention) and migrations arrive in milestone M1.
 */
export async function createTestDb(testFile: string): Promise<TestDb> {
  const url = inject("databaseUrl");
  if (url === "") {
    throw new Error(
      "Database tests are skipped (ATM_SKIP_DB_TESTS=1); guard with databaseAvailable().",
    );
  }

  const schema = `t_${createHash("sha1").update(testFile).digest("hex").slice(0, 16)}`;

  const admin = new pg.Pool({ connectionString: url, max: 1 });
  try {
    await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await admin.query(`CREATE SCHEMA ${schema}`);
  } finally {
    await admin.end();
  }

  const pool = new pg.Pool({ connectionString: url, options: `-c search_path=${schema}` });
  return {
    pool,
    schema,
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
