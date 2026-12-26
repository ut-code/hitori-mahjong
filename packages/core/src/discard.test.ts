import { describe, expect, it } from "vite-plus/test";
import { applyDiscard } from "./discard";
import { tiles } from "./test-tiles";
import type { GameState } from "./types/game";

function state(overrides: Partial<GameState> = {}): GameState {
  return {
    kyoku: 1,
    junme: 3,
    remainTsumo: 10,
    score: 0,
    tehai: tiles("5m1m3m"),
    tsumohai: tiles("9s")[0],
    nextTsumohai: tiles("1z")[0],
    sutehai: tiles("2p"),
    ...overrides,
  };
}

describe("applyDiscard", () => {
  it("discards the drawn tile on tsumogiri and draws the next one", () => {
    expect(applyDiscard(state(), { intent: "tsumogiri" })).toEqual({
      ...state(),
      tehai: tiles("135m"),
      tsumohai: tiles("1z")[0],
      nextTsumohai: null,
      junme: 4,
      remainTsumo: 9,
      sutehai: tiles("2p9s"),
    });
  });

  it("discards a tile from the sorted hand and adds the drawn tile", () => {
    expect(applyDiscard(state(), { intent: "tedashi", index: 1 })).toEqual({
      ...state(),
      tehai: tiles("15m9s"),
      tsumohai: tiles("1z")[0],
      nextTsumohai: null,
      junme: 4,
      remainTsumo: 9,
      sutehai: tiles("2p3m"),
    });
  });

  it("does not let the remaining draws go below zero", () => {
    expect(applyDiscard(state({ remainTsumo: 0 }), { intent: "tsumogiri" }).remainTsumo).toBe(0);
  });

  it("does nothing before a tile is drawn", () => {
    const before = state({ tsumohai: null });
    expect(applyDiscard(before, { intent: "tsumogiri" })).toBe(before);
  });

  it("does nothing for an index outside the hand", () => {
    const before = state();
    expect(applyDiscard(before, { intent: "tedashi", index: 3 })).toBe(before);
  });
});
