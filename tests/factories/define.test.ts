import { describe, expect, it } from "vitest";
import { defineFactory } from "./define.js";

describe("defineFactory", () => {
  it("numbers each built object and applies overrides", () => {
    const org = defineFactory((n) => ({ id: `org-${String(n)}`, name: "Acme", cap: 20 }));
    expect(org()).toEqual({ id: "org-1", name: "Acme", cap: 20 });
    expect(org({ name: "Globex" })).toEqual({ id: "org-2", name: "Globex", cap: 20 });
  });
});
