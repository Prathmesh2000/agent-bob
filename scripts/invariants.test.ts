import { describe, expect, it } from "vitest";
import { checkInvariants, parseInvariants, testedIds } from "./invariants.ts";

const md = [
  "- **INV-T1** Every row has org_id.",
  "- **INV-X1** (untestable) Infra is code.",
  "- **INV-A1** Append-only.",
].join("\n");

describe("parseInvariants", () => {
  it("reads ids and the untestable marker", () => {
    expect(parseInvariants(md)).toEqual([
      { id: "INV-T1", testable: true },
      { id: "INV-X1", testable: false },
      { id: "INV-A1", testable: true },
    ]);
  });
});

describe("testedIds", () => {
  it("keeps only INV-xx.test.ts names", () => {
    expect(testedIds(["INV-T1.test.ts", ".gitkeep", "notes.test.ts"])).toEqual(["INV-T1"]);
  });
});

describe("checkInvariants", () => {
  const invariants = parseInvariants(md);

  it("passes when every testable id is tested or pending", () => {
    expect(checkInvariants({ invariants, tested: ["INV-T1"], pending: ["INV-A1"] })).toEqual([]);
  });

  it("fails on a testable id with no test and not pending", () => {
    const errors = checkInvariants({ invariants, tested: ["INV-T1"], pending: [] });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("INV-A1");
  });

  it("does not require a test for an untestable id", () => {
    expect(checkInvariants({ invariants, tested: [], pending: ["INV-T1", "INV-A1"] })).toEqual([]);
  });

  it("fails when a pending id already has a test", () => {
    const errors = checkInvariants({
      invariants,
      tested: ["INV-T1", "INV-A1"],
      pending: ["INV-A1"],
    });
    expect(errors).toEqual(["INV-A1: has a test now; remove it from the pending list"]);
  });

  it("fails on pending ids that are untestable or unknown, and on stray test files", () => {
    const errors = checkInvariants({
      invariants,
      tested: ["INV-T1", "INV-Z9"],
      pending: ["INV-A1", "INV-X1"],
    });
    expect(errors.join("\n")).toContain("INV-X1: on the pending list but not a testable");
    expect(errors.join("\n")).toContain("INV-Z9: test file exists but the id is not");
  });

  it("fails when the pending list grows past the base", () => {
    const errors = checkInvariants({
      invariants,
      tested: [],
      pending: ["INV-T1", "INV-A1"],
      basePending: ["INV-T1"],
    });
    expect(errors).toEqual(["INV-A1: added to the pending list; it may only shrink"]);
  });
});
