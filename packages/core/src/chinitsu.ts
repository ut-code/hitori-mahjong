import judgeAgari from "./agari";
import type { Hai, SuhaiKind } from "./types/hai";

export type ChinitsuQuizKind = "machi" | "iishanten";

export type Wait = { value: number; remaining: number };

export type TenpaiDiscard = { discard: number; waits: Wait[]; totalRemaining: number };

const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const SUITS: SuhaiKind[] = ["manzu", "pinzu", "souzu"];
const MAX_GENERATION_ATTEMPTS = 10000;

function countOf(values: number[], value: number): number {
  return values.filter((v) => v === value).length;
}

function toHai(values: number[]): Hai[] {
  return values.map((value) => ({ kind: "manzu", value }));
}

export function getWaits(values: number[]): Wait[] {
  return VALUES.filter((value) => countOf(values, value) < 4)
    .filter((value) => judgeAgari(toHai([...values, value])))
    .map((value) => ({ value, remaining: 4 - countOf(values, value) }));
}

export function getTenpaiDiscards(values: number[]): TenpaiDiscard[] {
  return [...new Set(values)]
    .map((discard) => {
      const rest = [...values];
      rest.splice(rest.indexOf(discard), 1);
      const waits = getWaits(rest);
      return {
        discard,
        waits,
        totalRemaining: waits.reduce((sum, w) => sum + w.remaining, 0),
      };
    })
    .filter((d) => d.waits.length > 0)
    .sort((a, b) => b.totalRemaining - a.totalRemaining || a.discard - b.discard);
}

function drawValues(count: number, random: () => number): number[] {
  const wall = VALUES.flatMap((value) => [value, value, value, value]);
  for (let i = wall.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [wall[i], wall[j]] = [wall[j], wall[i]];
  }
  return wall.slice(0, count).sort((a, b) => a - b);
}

function isGoodMachiQuestion(values: number[]): boolean {
  return getWaits(values).length >= 2;
}

function isGoodIishantenQuestion(values: number[]): boolean {
  if (judgeAgari(toHai(values))) return false;
  const discards = getTenpaiDiscards(values);
  return discards.length >= 2 && discards[0].totalRemaining > discards.at(-1)!.totalRemaining;
}

export function generateChinitsuQuiz(
  kind: ChinitsuQuizKind,
  random: () => number = Math.random,
): { suit: SuhaiKind; values: number[] } {
  const count = kind === "machi" ? 13 : 14;
  const isGood = kind === "machi" ? isGoodMachiQuestion : isGoodIishantenQuestion;
  const suit = SUITS[Math.floor(random() * SUITS.length)];
  for (let i = 0; i < MAX_GENERATION_ATTEMPTS; i++) {
    const values = drawValues(count, random);
    if (isGood(values)) return { suit, values };
  }
  throw new Error(`Failed to generate a ${kind} question`);
}

export function gradeMachi(values: number[], answer: number[]) {
  const waits = getWaits(values);
  const expected = waits.map((w) => w.value).join(",");
  const actual = [...new Set(answer)].sort((a, b) => a - b).join(",");
  return { isCorrect: expected === actual, waits };
}

export function gradeIishanten(values: number[], discard: number) {
  const discards = getTenpaiDiscards(values);
  const best = discards[0]?.totalRemaining ?? 0;
  const chosen = discards.find((d) => d.discard === discard);
  return { isCorrect: chosen !== undefined && chosen.totalRemaining === best, discards };
}
