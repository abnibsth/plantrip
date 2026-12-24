import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn", () => {
  it("keeps a design-scale font size next to a text colour", () => {
    // The regression this file exists for: tailwind-merge used to read the
    // unknown `text-h2` as a colour and drop it in favour of `text-tinta`.
    expect(cn("text-h2", "text-tinta")).toBe("text-h2 text-tinta");
    expect(cn("text-hero", "text-awan")).toBe("text-hero text-awan");
    expect(cn("text-small", "text-rimba")).toBe("text-small text-rimba");
  });

  it("still treats two sizes as a conflict", () => {
    expect(cn("text-h2", "text-h1")).toBe("text-h1");
    expect(cn("text-base", "text-small")).toBe("text-small");
  });

  it("still treats two colours as a conflict", () => {
    expect(cn("text-tinta", "text-awan")).toBe("text-awan");
  });

  it("resolves the design radii against each other", () => {
    expect(cn("rounded-card", "rounded-button")).toBe("rounded-button");
    expect(cn("rounded-card", "bg-awan")).toBe("rounded-card bg-awan");
  });

  it("lets a caller's class beat the component's own", () => {
    expect(cn("bg-fajar px-4", "bg-rimba")).toBe("px-4 bg-rimba");
  });
});
