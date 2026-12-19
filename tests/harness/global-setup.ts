import { PostgreSqlContainer } from "@testcontainers/postgresql";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    /** Connection string of the shared test Postgres, or "" when DB tests are explicitly skipped. */
    databaseUrl: string;
  }
}

// Not yet checked against the Postgres version Aurora offers with pgvector (AD-37/AD-52).
const DEFAULT_IMAGE = "pgvector/pgvector:pg17";

/**
 * Starts one real Postgres per test run (docs/TESTING.md: never mock the DB for tenancy or RLS).
 * Order of preference:
 *  1. ATM_TEST_DATABASE_URL: an existing server (CI service container).
 *  2. A Testcontainers Postgres (needs Docker). ATM_TEST_PG_IMAGE overrides the image.
 *  3. ATM_SKIP_DB_TESTS=1: explicit opt-out; database tests skip. Never set this in CI.
 * Otherwise it fails with instructions, so a missing database is never a silent pass.
 */
export async function setup(project: TestProject): Promise<(() => Promise<void>) | undefined> {
  const existing = process.env["ATM_TEST_DATABASE_URL"];
  if (existing !== undefined && existing !== "") {
    project.provide("databaseUrl", existing);
    return undefined;
  }

  if (process.env["ATM_SKIP_DB_TESTS"] === "1") {
    project.provide("databaseUrl", "");
    return undefined;
  }

  try {
    const container = await new PostgreSqlContainer(
      process.env["ATM_TEST_PG_IMAGE"] ?? DEFAULT_IMAGE,
    ).start();
    project.provide("databaseUrl", container.getConnectionUri());
    return async () => {
      await container.stop();
    };
  } catch (error) {
    throw new Error(
      "No test database. Start Docker, or set ATM_TEST_DATABASE_URL to a Postgres server. " +
        "To skip database tests deliberately (never in CI), set ATM_SKIP_DB_TESTS=1.",
      { cause: error },
    );
  }
}
