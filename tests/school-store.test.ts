import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("school store", () => {
  it("uses the official Isin School store URL", () => {
    const servicesFile = readFileSync(join(process.cwd(), "lib", "school-services.ts"), "utf8");

    expect(servicesFile).toContain('store: "https://store.isinschools.org"');
  });
});
