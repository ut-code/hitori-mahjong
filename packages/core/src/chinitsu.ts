export type ChinitsuQuizKind = "machi" | "iishanten";

export type Wait = { value: number; remaining: number };

export type TenpaiDiscard = { discard: number; waits: Wait[]; totalRemaining: number };

const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const CHINITSU_TILE_COUNTS: Record<ChinitsuQuizKind, number[]> = {
  machi: [4, 7, 10, 13],
  iishanten: [5, 8, 11, 14],
};
const MAX_GENERATION_ATTEMPTS = 10000;

function countOf(values: number[], value: number): number {
  return values.filter((v) => v === value).length;
}

function toCounts(values: number[]): number[] {
  const counts = Array(10).fill(0);
  for (const value of values) counts[value] += 1;
  return counts;
}

function isAllMentsu(counts: number[]): boolean {
  const first = counts.findIndex((c) => c > 0);
  if (first === -1) return true;
  if (counts[first] >= 3) {
    counts[first] -= 3;
    const ok = isAllMentsu(counts);
    counts[first] += 3;
    if (ok) return true;
  }
  if (first <= 7 && counts[first + 1] > 0 && counts[first + 2] > 0) {
    for (const i of [first, first + 1, first + 2]) counts[i] -= 1;
    const ok = isAllMentsu(counts);
    for (const i of [first, first + 1, first + 2]) counts[i] += 1;
    if (ok) return true;
  }
  return false;
}

function isChiitoitsu(counts: number[]): boolean {
  return counts.filter((c) => c === 2).length === 7;
}

export function isAgari(values: number[]): boolean {
  if (values.length % 3 !== 2) return false;
  const counts = toCounts(values);
  if (isChiitoitsu(counts)) return true;
  return VALUES.some((janto) => {
    if (counts[janto] < 2) return false;
    counts[janto] -= 2;
    const ok = isAllMentsu(counts);
    counts[janto] += 2;
    return ok;
  });
}

export function getWaits(values: number[]): Wait[] {
  return VALUES.filter((value) => countOf(values, value) < 4)
    .filter((value) => isAgari([...values, value]))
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
  if (isAgari(values)) return false;
  const discards = getTenpaiDiscards(values);
  return discards.length >= 2 && discards[0].totalRemaining > discards.at(-1)!.totalRemaining;
}

export function generateChinitsuQuiz(
  kind: ChinitsuQuizKind,
  tileCount: number,
  random: () => number = Math.random,
): number[] {
  const isGood = kind === "machi" ? isGoodMachiQuestion : isGoodIishantenQuestion;
  for (let i = 0; i < MAX_GENERATION_ATTEMPTS; i++) {
    const values = drawValues(tileCount, random);
    if (isGood(values)) return values;
  }
  throw new Error(`Failed to generate a ${kind} question with ${tileCount} tiles`);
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
