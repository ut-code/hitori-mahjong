import { describe, expect, it } from "vite-plus/test";
import {
  CHINITSU_TILE_COUNTS,
  furoValues,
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
    expect(gradeMachi({ tehai: values, furo: [] }, waits).isCorrect).toBe(true);
    expect(gradeMachi({ tehai: values, furo: [] }, waits.slice(1)).isCorrect).toBe(false);
  });

  it("accepts only the best discard for iishanten", () => {
    const values = [1, 1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 9];
    const discards = getTenpaiDiscards(values);
    expect(gradeIishanten({ tehai: values, furo: [] }, discards[0].discard).isCorrect).toBe(true);
  });
});

describe("visible furo tiles", () => {
  it("are subtracted from the remaining count", () => {
    expect(getWaits([2, 3, 5, 5], [1, 1, 1])).toEqual([
      { value: 1, remaining: 1 },
      { value: 4, remaining: 4 },
    ]);
  });

  it("exclude a wait whose four tiles are all visible", () => {
    expect(getWaits([2, 3, 5, 5], [1, 1, 1, 1]).map((w) => w.value)).toEqual([4]);
  });
});

describe("generateChinitsuQuiz", () => {
  it.each(CHINITSU_TILE_COUNTS.machi)(
    "generates %i-tile machi questions with two or more waits",
    (count) => {
      for (let i = 0; i < 10; i++) {
        const { tehai, furo } = generateChinitsuQuiz("machi", count);
        expect(tehai).toHaveLength(count);
        expect(tehai.length + furo.length * 3).toBe(13);
        expect(getWaits(tehai, furoValues(furo)).length).toBeGreaterThanOrEqual(2);
      }
    },
  );

  it.each(CHINITSU_TILE_COUNTS.iishanten)(
    "generates %i-tile iishanten questions where the choice matters",
    (count) => {
      for (let i = 0; i < 10; i++) {
        const { tehai, furo } = generateChinitsuQuiz("iishanten", count);
        expect(tehai).toHaveLength(count);
        expect(tehai.length + furo.length * 3).toBe(14);
        const discards = getTenpaiDiscards(tehai, furoValues(furo));
        expect(discards.length).toBeGreaterThanOrEqual(2);
        expect(discards[0].totalRemaining).toBeGreaterThan(discards.at(-1)!.totalRemaining);
      }
    },
  );

  it("uses no tile more than four times across tehai and furo", () => {
    for (let i = 0; i < 50; i++) {
      const { tehai, furo } = generateChinitsuQuiz("machi", 4);
      const all = [...tehai, ...furoValues(furo)];
      for (let v = 1; v <= 9; v++) expect(all.filter((x) => x === v).length).toBeLessThanOrEqual(4);
    }
  });

  it("makes chi a sequence called from kamicha and pon a triplet", () => {
    for (let i = 0; i < 50; i++) {
      for (const f of generateChinitsuQuiz("machi", 4).furo) {
        const sorted = [...f.values].sort((a, b) => a - b);
        if (f.kind === "chi") {
          expect(f.calledFrom).toBe("kamicha");
          expect(sorted).toEqual([sorted[0], sorted[0] + 1, sorted[0] + 2]);
        } else {
          expect(new Set(f.values).size).toBe(1);
        }
      }
    }
  });
});
