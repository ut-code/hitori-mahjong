import { describe, expect, it } from "vite-plus/test";
import {
  CHINITSU_TILE_COUNTS,
  generateChinitsuQuiz,
  getTenpaiDiscards,
  isAgari,
  getWaits,
  gradeIishanten,
  gradeMachi,
} from "./chinitsu";

describe("isAgari", () => {
  it("accepts hands smaller than 14 tiles", () => {
    expect(isAgari([3, 4, 5, 9, 9])).toBe(true);
    expect(isAgari([1, 1])).toBe(true);
  });

  it("accepts chiitoitsu", () => {
    expect(isAgari([1, 1, 2, 2, 3, 3, 5, 5, 6, 6, 8, 8, 9, 9])).toBe(true);
  });

  it("rejects a non-agari hand", () => {
    expect(isAgari([1, 2, 4, 9, 9])).toBe(false);
  });
});

describe("getWaits", () => {
  it("finds the nobetan wait", () => {
    expect(getWaits([1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9])).toEqual([
      { value: 1, remaining: 1 },
      { value: 2, remaining: 3 },
      { value: 3, remaining: 3 },
      { value: 4, remaining: 3 },
      { value: 5, remaining: 3 },
      { value: 6, remaining: 3 },
      { value: 7, remaining: 3 },
      { value: 8, remaining: 3 },
      { value: 9, remaining: 1 },
    ]);
  });

  it("excludes a wait whose four tiles are all in hand", () => {
    expect(getWaits([1, 1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9]).map((w) => w.value)).not.toContain(1);
  });

  it("returns nothing for a non-tenpai hand", () => {
    expect(getWaits([1, 1, 1, 1, 3, 3, 3, 3, 5, 5, 5, 5, 9])).toEqual([]);
  });
});

describe("getTenpaiDiscards", () => {
  it("sorts discards by remaining tiles", () => {
    const discards = getTenpaiDiscards([1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 9]);
    expect(discards[0].totalRemaining).toBeGreaterThanOrEqual(discards.at(-1)!.totalRemaining);
  });
});

describe("grading", () => {
  it("requires every wait for machi", () => {
    const values = [2, 3, 4, 5, 6, 7, 8, 8, 8, 1, 1, 1, 9].sort((a, b) => a - b);
    const waits = getWaits(values).map((w) => w.value);
    expect(gradeMachi(values, waits).isCorrect).toBe(true);
    expect(gradeMachi(values, waits.slice(1)).isCorrect).toBe(false);
  });

  it("accepts only the best discard for iishanten", () => {
    const values = [1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 9];
    const discards = getTenpaiDiscards(values);
    expect(gradeIishanten(values, discards[0].discard).isCorrect).toBe(true);
  });
});

describe("generateChinitsuQuiz", () => {
  it.each(CHINITSU_TILE_COUNTS.machi)(
    "generates %i-tile machi questions with two or more waits",
    (count) => {
      for (let i = 0; i < 10; i++) {
        const values = generateChinitsuQuiz("machi", count);
        expect(values).toHaveLength(count);
        expect(getWaits(values).length).toBeGreaterThanOrEqual(2);
      }
    },
  );

  it.each(CHINITSU_TILE_COUNTS.iishanten)(
    "generates %i-tile iishanten questions where the choice matters",
    (count) => {
      for (let i = 0; i < 10; i++) {
        const values = generateChinitsuQuiz("iishanten", count);
        expect(values).toHaveLength(count);
        const discards = getTenpaiDiscards(values);
        expect(discards.length).toBeGreaterThanOrEqual(2);
        expect(discards[0].totalRemaining).toBeGreaterThan(discards.at(-1)!.totalRemaining);
      }
    },
  );
});
