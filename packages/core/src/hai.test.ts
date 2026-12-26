import { describe, expect, it } from "vite-plus/test";
import type { JihaiValue } from "./types/hai";
import { constructHai, haiToIndex, indexToHai, sortTehai } from "./hai";
import { tiles } from "./test-tiles";

describe("indexToHai", () => {
  it("converts all valid indexes to tiles and back", () => {
    for (let index = 1; index <= 34; index++) {
      expect(haiToIndex(indexToHai(index))).toBe(index);
    }
  });

  it("maps honor tile indexes correctly", () => {
    const jihaiByIndex: Record<number, JihaiValue> = {
      28: "ton",
      29: "nan",
      30: "sya",
      31: "pei",
      32: "haku",
      33: "hatsu",
      34: "tyun",
    };

    for (const [indexText, value] of Object.entries(jihaiByIndex)) {
      const index = Number(indexText);
      expect(indexToHai(index)).toEqual({ kind: "jihai", value });
    }
  });
});

describe("indexToHai bounds", () => {
  it.each([0, 35])("throws for index %i", (index) => {
    expect(() => indexToHai(index)).toThrow("invalid index");
  });
});

describe("sortTehai", () => {
  it("orders tiles by suit and value", () => {
    expect(sortTehai(tiles("1z9s1p5m1m"))).toEqual(tiles("15m1p9s1z"));
  });
});

describe("constructHai", () => {
  it("rejects a suit tile with an honor value", () => {
    expect(() => constructHai("manzu", "ton")).toThrow("suhai requires number");
  });

  it("rejects an honor tile with a number", () => {
    expect(() => constructHai("jihai", 1)).toThrow("jihai requires JihaiValue");
  });
});
