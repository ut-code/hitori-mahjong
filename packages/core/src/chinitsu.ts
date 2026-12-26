export type ChinitsuQuizKind = "machi" | "iishanten";

export type Wait = { value: number; remaining: number };

export type FuroSource = "kamicha" | "toimen" | "shimocha";

export type Furo = { kind: "chi" | "pon"; values: number[]; calledFrom: FuroSource };

export type ChinitsuQuestion = { tehai: number[]; furo: Furo[] };

export type TenpaiDiscard = { discard: number; waits: Wait[]; totalRemaining: number };

const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const CHINITSU_TILE_COUNTS: Record<ChinitsuQuizKind, number[]> = {
  machi: [4, 7, 10, 13],
  iishanten: [5, 8, 11, 14],
};
const MAX_GENERATION_ATTEMPTS = 10000;
const FURO_SOURCES: FuroSource[] = ["kamicha", "toimen", "shimocha"];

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

export function furoValues(furo: Furo[]): number[] {
  return furo.flatMap((f) => f.values);
}

export function getWaits(values: number[], visible: number[] = []): Wait[] {
  return VALUES.map((value) => ({
    value,
    remaining: 4 - countOf(values, value) - countOf(visible, value),
  }))
    .filter((w) => w.remaining > 0)
    .filter((w) => isAgari([...values, w.value]));
}

export function getTenpaiDiscards(values: number[], visible: number[] = []): TenpaiDiscard[] {
  return [...new Set(values)]
    .map((discard) => {
      const rest = [...values];
      rest.splice(rest.indexOf(discard), 1);
      const waits = getWaits(rest, visible);
      return {
        discard,
        waits,
        totalRemaining: waits.reduce((sum, w) => sum + w.remaining, 0),
      };
    })
    .filter((d) => d.waits.length > 0)
    .sort((a, b) => b.totalRemaining - a.totalRemaining || a.discard - b.discard);
}

function pick<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

function shuffledWall(random: () => number): number[] {
  const wall = VALUES.flatMap((value) => [value, value, value, value]);
  for (let i = wall.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [wall[i], wall[j]] = [wall[j], wall[i]];
  }
  return wall;
}

function takeFrom(wall: number[], values: number[]): boolean {
  if (values.some((v) => countOf(wall, v) < countOf(values, v))) return false;
  for (const v of values) wall.splice(wall.indexOf(v), 1);
  return true;
}

function drawFuro(wall: number[], random: () => number): Furo | null {
  if (random() < 0.5) {
    const start = 1 + Math.floor(random() * 7);
    const sequence = [start, start + 1, start + 2];
    if (!takeFrom(wall, sequence)) return null;
    const called = pick(sequence, random);
    const rest = sequence.filter((v) => v !== called);
    return { kind: "chi", values: [called, ...rest], calledFrom: "kamicha" };
  }
  const value = pick(VALUES, random);
  if (!takeFrom(wall, [value, value, value])) return null;
  return { kind: "pon", values: [value, value, value], calledFrom: pick(FURO_SOURCES, random) };
}

function drawQuestion(
  tileCount: number,
  furoCount: number,
  random: () => number,
): ChinitsuQuestion | null {
  const wall = shuffledWall(random);
  const furo: Furo[] = [];
  for (let i = 0; i < furoCount; i++) {
    const f = drawFuro(wall, random);
    if (!f) return null;
    furo.push(f);
  }
  return { tehai: wall.slice(0, tileCount).sort((a, b) => a - b), furo };
}

function isGoodMachiQuestion({ tehai, furo }: ChinitsuQuestion): boolean {
  return getWaits(tehai, furoValues(furo)).length >= 2;
}

function isGoodIishantenQuestion({ tehai, furo }: ChinitsuQuestion): boolean {
  if (isAgari(tehai)) return false;
  const discards = getTenpaiDiscards(tehai, furoValues(furo));
  return discards.length >= 2 && discards[0].totalRemaining > discards.at(-1)!.totalRemaining;
}

export function generateChinitsuQuiz(
  kind: ChinitsuQuizKind,
  tileCount: number,
  random: () => number = Math.random,
): ChinitsuQuestion {
  const isGood = kind === "machi" ? isGoodMachiQuestion : isGoodIishantenQuestion;
  const fullCount = kind === "machi" ? 13 : 14;
  const furoCount = (fullCount - tileCount) / 3;
  for (let i = 0; i < MAX_GENERATION_ATTEMPTS; i++) {
    const question = drawQuestion(tileCount, furoCount, random);
    if (question && isGood(question)) return question;
  }
  throw new Error(`Failed to generate a ${kind} question with ${tileCount} tiles`);
}

export function gradeMachi({ tehai, furo }: ChinitsuQuestion, answer: number[]) {
  const waits = getWaits(tehai, furoValues(furo));
  const expected = waits.map((w) => w.value).join(",");
  const actual = [...new Set(answer)].sort((a, b) => a - b).join(",");
  return { isCorrect: expected === actual, waits };
}

export function gradeIishanten({ tehai, furo }: ChinitsuQuestion, discard: number) {
  const discards = getTenpaiDiscards(tehai, furoValues(furo));
  const best = discards[0]?.totalRemaining ?? 0;
  const chosen = discards.find((d) => d.discard === discard);
  return { isCorrect: chosen !== undefined && chosen.totalRemaining === best, discards };
}
