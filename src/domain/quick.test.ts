import { describe, expect, it } from "vitest";
import { makeStop } from "@/test/factories";
import { history } from "./quick";

describe("history", () => {
  it("lists the stops of a kind that have a result to tell, newest first", () => {
    const result = { en: "x", pt: "x" };
    const walk = [
      makeStop({ id: "school", kind: "education", result }),
      makeStop({ id: "first", result }),
      makeStop({ id: "untold" }),
      makeStop({ id: "latest", result }),
      makeStop({ id: "next", kind: "next" }),
    ];

    expect(history(walk, "work").map(({ id }) => id)).toEqual(["latest", "first"]);
    expect(history(walk, "education").map(({ id }) => id)).toEqual(["school"]);
  });
});
