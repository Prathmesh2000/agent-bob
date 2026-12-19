import { describe, expect, it } from "vitest";
import { createFakeClock } from "./clock.js";
import { createIdGen } from "./ids.js";

describe("createFakeClock", () => {
  it("starts at the given time and only moves when advanced", () => {
    const clock = createFakeClock("2026-03-01T00:00:00.000Z");
    expect(clock.now().toISOString()).toBe("2026-03-01T00:00:00.000Z");
    clock.advance(1500);
    expect(clock.now().toISOString()).toBe("2026-03-01T00:00:01.500Z");
  });
});

describe("createIdGen", () => {
  it("counts per prefix, deterministically", () => {
    const id = createIdGen();
    expect([id("org"), id("org"), id("proj"), id("org")]).toEqual([
      "org-1",
      "org-2",
      "proj-1",
      "org-3",
    ]);
  });
});
