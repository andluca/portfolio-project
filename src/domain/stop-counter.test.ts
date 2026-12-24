import { describe, expect, it } from "vitest";
import { stopCounter } from "./stop-counter";

describe("stopCounter", () => {
  it("reads the stop and the total, two digits each, in the locale", () => {
    expect(stopCounter(1, 11, "en")).toBe("STOP 01 / 11");
    expect(stopCounter(5, 11, "pt")).toBe("PARADA 05 / 11");
    expect(stopCounter(12, 120, "en")).toBe("STOP 12 / 120");
  });
});
