import { describe, expect, it } from "vite-plus/test";
import type { Hai } from "./types/hai";
import judgeAgari from "./agari";
import { constructHai, sortTehai } from "./hai";
import { tiles } from "./test-tiles";

function manzu(v: number): Hai {
  return constructHai("manzu", v);
}
function pinzu(v: number): Hai {
  return constructHai("pinzu", v);
}
function souzu(v: number): Hai {
  return constructHai("souzu", v);
}
function jihai(v: "ton" | "nan" | "sya" | "pei" | "haku" | "hatsu" | "tyun"): Hai {
  return constructHai("jihai", v);
}

describe("judgeAgari", () => {
  it("recognizes a standard 4-mentsu 1-janto hand", () => {
    const tehai = sortTehai([
      manzu(1),
      manzu(1),
      pinzu(1),
      pinzu(2),
      pinzu(3),
      souzu(1),
      souzu(2),
      souzu(3),
      jihai("ton"),
      jihai("ton"),
      jihai("ton"),
      manzu(5),
      manzu(6),
      manzu(7),
    ]);
    expect(judgeAgari(tehai)).toBe(true);
  });

  it("recognizes chiitoitsu (7 pairs)", () => {
    const tehai = sortTehai([
      manzu(1),
      manzu(1),
      manzu(3),
      manzu(3),
      pinzu(2),
      pinzu(2),
      pinzu(5),
      pinzu(5),
      souzu(1),
      souzu(1),
      souzu(7),
      souzu(7),
      jihai("ton"),
      jihai("ton"),
    ]);
    expect(judgeAgari(tehai)).toBe(true);
  });

  it("returns false for an incomplete hand", () => {
    const tehai = sortTehai([
      manzu(1),
      manzu(2),
      pinzu(1),
      pinzu(2),
      pinzu(3),
      souzu(1),
      souzu(2),
      souzu(3),
      jihai("ton"),
      jihai("ton"),
      jihai("ton"),
      manzu(5),
      manzu(6),
      manzu(8),
    ]);
    expect(judgeAgari(tehai)).toBe(false);
  });

  it("returns false for tenpai (not yet complete)", () => {
    const tehai = sortTehai([
      manzu(1),
      manzu(1),
      pinzu(1),
      pinzu(2),
      pinzu(3),
      souzu(1),
      souzu(2),
      souzu(3),
      jihai("ton"),
      jihai("ton"),
      jihai("ton"),
      manzu(5),
      manzu(6),
    ]);
    expect(judgeAgari(tehai)).toBe(false);
  });
});

describe("judgeAgari with tile notation", () => {
  it("recognizes repeated sequences and sequences ending on 9", () => {
    expect(judgeAgari(tiles("112233m456p789s55z"))).toBe(true);
  });

  it("does not take a triplet when the tiles are needed for sequences", () => {
    expect(judgeAgari(tiles("122333445m789s55z"))).toBe(true);
  });

  it.each([
    ["a gap inside a sequence", "13m456p789s111z55z9m"],
    ["a triplet that must be broken into sequences", "1112233m456p78s55z"],
    ["consecutive honor tiles", "123m456p789s123z55z"],
    ["a sequence that would reuse its first tile", "12233m456p789s55z9m"],
    ["a sequence that would reuse its middle tile", "11233m456p789s55z9m"],
    ["a sequence that would reuse its last tile", "11223m456p789s55z9m"],
  ])("rejects a hand with %s", (_, notation) => {
    expect(judgeAgari(tiles(notation))).toBe(false);
  });
});
