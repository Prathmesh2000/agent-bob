import { toMigration, migrate } from "@atm/core/db/migrate.js";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, databaseAvailable, type TestDb } from "../harness/db.js";

const m = (name: string, sql: string) => toMigration(name, sql);

describe.skipIf(!databaseAvailable())("migration runner and roles", () => {
  let db: TestDb;
  beforeAll(async () => {
    db = await createTestDb("migrate-test");
  });
  afterAll(async () => {
    await db.close();
  });

  /** Runs the migrations on a fresh schema-scoped connection as atm_migrate. */
  async function run(schemaName: string, files: ReturnType<typeof m>[]): Promise<string[]> {
    const client = new pg.Client({
      connectionString: process.env["ATM_TEST_DATABASE_URL"],
      options: `-c search_path=${schemaName}`,
    });
    await client.connect();
    try {
      await client.query(`CREATE SCHEMA IF NOT EXISTS ${schemaName} AUTHORIZATION atm_migrate`);
      await client.query("SET ROLE atm_migrate");
      return await migrate(client, files);
    } finally {
      await client.end();
    }
  }

  const one = m("0001_a.sql", "CREATE TABLE a (id int)");
  const two = m("0002_b.sql", "CREATE TABLE b (id int)");

  it("applies migrations in order, then does nothing on a re-run", async () => {
    expect(
      await run(
        "t_mig_order",
        [two, one].sort((x, y) => x.number - y.number),
      ),
    ).toEqual(["0001_a.sql", "0002_b.sql"]);
    expect(await run("t_mig_order", [one, two])).toEqual([]);
  });

  it("refuses a migration edited after it was applied", async () => {
    await run("t_mig_edit", [one]);
    await expect(
      run("t_mig_edit", [m("0001_a.sql", "CREATE TABLE a (id bigint)")]),
    ).rejects.toThrow(/modified after it was applied/);
  });

  it("refuses an applied migration that disappeared", async () => {
    await run("t_mig_gone", [one, two]);
    await expect(run("t_mig_gone", [one])).rejects.toThrow(/missing from the files/);
  });

  it("refuses a new migration numbered below an applied one", async () => {
    await run("t_mig_order2", [two]);
    await expect(run("t_mig_order2", [one, two])).rejects.toThrow(/numbered below an applied/);
  });

  it("rolls back a failing migration and does not record it", async () => {
    const bad = m("0002_bad.sql", "CREATE TABLE half (id int); SELECT 1/0;");
    await run("t_mig_fail", [one]);
    await expect(run("t_mig_fail", [one, bad])).rejects.toThrow(/0002_bad.sql failed/);
    const tables = await db.pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 't_mig_fail'",
    );
    expect(tables.rows.map((r: { table_name: string }) => r.table_name).sort()).toEqual([
      "a",
      "schema_migrations",
    ]);
    expect(await run("t_mig_fail", [one])).toEqual([]);
  });

  it("creates objects owned by atm_migrate, which is not a superuser and cannot bypass RLS", async () => {
    await run("t_mig_owner", [one]);
    const owner = await db.pool.query<{ tableowner: string }>(
      "SELECT tableowner FROM pg_tables WHERE schemaname = 't_mig_owner' AND tablename = 'a'",
    );
    expect(owner.rows[0]?.tableowner).toBe("atm_migrate");
    const roles = await db.pool.query<{
      rolname: string;
      rolsuper: boolean;
      rolbypassrls: boolean;
      rolcanlogin: boolean;
    }>(
      "SELECT rolname, rolsuper, rolbypassrls, rolcanlogin FROM pg_roles WHERE rolname LIKE 'atm\\_%' ORDER BY rolname",
    );
    expect(roles.rows).toEqual([
      { rolname: "atm_app", rolsuper: false, rolbypassrls: false, rolcanlogin: false },
      { rolname: "atm_migrate", rolsuper: false, rolbypassrls: false, rolcanlogin: false },
      { rolname: "atm_retention", rolsuper: false, rolbypassrls: false, rolcanlogin: false },
    ]);
  });

  it("does not let atm_app run DDL", async () => {
    await expect(
      db.asRole("atm_app", (c) => c.query("CREATE TABLE nope (id int)")),
    ).rejects.toThrow(/permission denied/);
  });
});
