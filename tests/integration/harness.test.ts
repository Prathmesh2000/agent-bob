import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, databaseAvailable, type TestDb } from "../harness/db.js";

describe.skipIf(!databaseAvailable())("test database harness", () => {
  let a: TestDb;
  let b: TestDb;

  beforeAll(async () => {
    a = await createTestDb("harness-a");
    b = await createTestDb("harness-b");
  });

  afterAll(async () => {
    await a.close();
    await b.close();
  });

  it("runs real Postgres queries in its own schema", async () => {
    await a.pool.query("CREATE TABLE thing (id int PRIMARY KEY, name text)");
    await a.pool.query("INSERT INTO thing VALUES (1, 'x')");
    const result = await a.pool.query<{ name: string }>("SELECT name FROM thing WHERE id = 1");
    expect(result.rows).toEqual([{ name: "x" }]);
  });

  it("isolates schemas between test files", async () => {
    await expect(b.pool.query("SELECT * FROM thing")).rejects.toThrow(/does not exist/);
  });
});
