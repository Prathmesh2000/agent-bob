import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checksum, loadMigrations, toMigration } from "./migrate.js";

const dirs: string[] = [];
function dirWith(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "atm-migrations-"));
  dirs.push(dir);
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("toMigration", () => {
  it("parses the number from the name", () => {
    expect(toMigration("0007_add_thing.sql", "select 1").number).toBe(7);
  });

  it.each(["7_x.sql", "0001-x.sql", "0001_Upper.sql", "0001_.sql", "x.sql"])(
    "rejects %s",
    (name) => {
      expect(() => toMigration(name, "")).toThrow(/Bad migration file name/);
    },
  );
});

describe("checksum", () => {
  it("ignores line-ending differences", () => {
    expect(checksum("a\r\nb")).toBe(checksum("a\nb"));
  });
  it("changes when the content changes", () => {
    expect(checksum("a")).not.toBe(checksum("b"));
  });
});

describe("loadMigrations", () => {
  it("returns files in number order and ignores non-sql files", () => {
    const dir = dirWith({ "0002_b.sql": "b", "0001_a.sql": "a", ".gitkeep": "" });
    expect(loadMigrations(dir).map((m) => m.name)).toEqual(["0001_a.sql", "0002_b.sql"]);
  });

  it("rejects duplicate numbers", () => {
    const dir = dirWith({ "0001_a.sql": "a", "0001_b.sql": "b" });
    expect(() => loadMigrations(dir)).toThrow(/Duplicate migration number 1/);
  });

  it("rejects a badly named sql file", () => {
    expect(() => loadMigrations(dirWith({ "init.sql": "x" }))).toThrow(/Bad migration file name/);
  });
});
