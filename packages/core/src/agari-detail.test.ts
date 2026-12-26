import { describe, expect, it } from "vite-plus/test";
import { getAgariDetail } from "./agari-detail";
import { tiles } from "./test-tiles";

describe("getAgariDetail", () => {
  it("takes a triplet when sequences alone cannot complete the hand", () => {
    expect(getAgariDetail(tiles("111m234m678p789s55z"))).toEqual({
      type: "standard",
      mentsu: [tiles("111m"), tiles("234m"), tiles("678p"), tiles("789s")],
      janto: tiles("55z"),
    });
  });

  it("prefers sequences when they complete the hand", () => {
    expect(getAgariDetail(tiles("111222333m789s11z"))).toEqual({
      type: "standard",
      mentsu: [tiles("123m"), tiles("123m"), tiles("123m"), tiles("789s")],
      janto: tiles("11z"),
    });
  });

  it("leaves a triplet unbroken only when sequences cannot use it", () => {
    expect(getAgariDetail(tiles("122333445m789s55z"))).toEqual({
      type: "standard",
      mentsu: [tiles("123m"), tiles("234m"), tiles("345m"), tiles("789s")],
      janto: tiles("55z"),
    });
  });

  it("returns seven pairs as chiitoitsu", () => {
    expect(getAgariDetail(tiles("1199m55p11s114477z"))).toEqual({
      type: "chiitoitsu",
      pairs: ["11m", "99m", "55p", "11s", "11z", "44z", "77z"].map(tiles),
    });
  });

  it.each([
    ["a hand one tile short of a set", "123m456p789s55z12z"],
    ["consecutive honor tiles", "123m456p789s123z55z"],
    ["a sequence across suits", "89m1p456p789s123s55z"],
    ["a sequence with a gap", "13m456p789s111z55z9m"],
    ["four of a kind counted as two pairs", "1111m55p11s114477z"],
  ])("returns null for %s", (_, notation) => {
    expect(getAgariDetail(tiles(notation))).toBeNull();
  });
});
