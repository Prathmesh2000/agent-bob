/**
 * Usage: ATM_DATABASE_URL=postgres://... node scripts/migrate.ts
 * Applies db/migrations as role atm_migrate. The connecting user must be a member of that role.
 * Roles must exist first (db/bootstrap/roles.sql). Prints the names applied.
 */
import pg from "pg";
import { loadMigrations, migrate } from "../packages/core/src/db/migrate.ts";

const url = process.env["ATM_DATABASE_URL"];
if (url === undefined || url === "") {
  process.stderr.write("ATM_DATABASE_URL is not set\n");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query("SET ROLE atm_migrate");
  const applied = await migrate(client, loadMigrations("db/migrations"));
  process.stdout.write(applied.length === 0 ? "Up to date\n" : `Applied: ${applied.join(", ")}\n`);
} finally {
  await client.end();
}
