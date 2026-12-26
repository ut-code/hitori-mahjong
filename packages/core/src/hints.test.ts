import { describe, expect, it } from "vite-plus/test";
import { buildHintDiscards } from "./hints";
import { tiles } from "./test-tiles";

describe("buildHintDiscards", () => {
  it("lists the discards that lower the shanten", () => {
    const [tsumohai] = tiles("6p");
    expect(buildHintDiscards(tiles("123m45p789s55z11z3z"), tsumohai, 1)).toEqual({
      discards: [{ hai: tiles("3z")[0], resultingShanten: 0 }],
      isAdvanceHint: true,
    });
  });

  it("lists the discards that keep the shanten, including the drawn tile", () => {
    const [tsumohai] = tiles("7z");
    expect(buildHintDiscards(tiles("123m456p789s55z13z"), tsumohai, 1)).toEqual({
      discards: [
        { hai: tiles("1z")[0], resultingShanten: 1 },
        { hai: tiles("3z")[0], resultingShanten: 1 },
        { hai: tiles("7z")[0], resultingShanten: 1 },
      ],
      isAdvanceHint: false,
    });
  });

  it("lists two copies of the same tile only once", () => {
    const [tsumohai] = tiles("7z");
    expect(buildHintDiscards(tiles("112m456p789s9m55z3z"), tsumohai, 2).discards).toEqual(
      ["1m", "2m", "9m", "3z", "7z"].map((notation) => ({
        hai: tiles(notation)[0],
        resultingShanten: 2,
      })),
    );
  });
});
