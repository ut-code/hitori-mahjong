import {
  CHINITSU_TILE_COUNTS,
  type ChinitsuQuizKind,
  generateChinitsuQuiz,
} from "@hitori-mahjong/core/chinitsu";

const QUESTIONS_PER_KIND = 100;

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(191);
const rows: string[] = [];
for (const kind of Object.keys(CHINITSU_TILE_COUNTS) as ChinitsuQuizKind[]) {
  const counts = CHINITSU_TILE_COUNTS[kind];
  const seen = new Set<string>();
  while (seen.size < QUESTIONS_PER_KIND) {
    const count = counts[seen.size % counts.length];
    const { tehai: values, furo } = generateChinitsuQuiz(kind, count, random);
    const key = JSON.stringify({ values, furo });
    if (seen.has(key)) continue;
    seen.add(key);
    const id = `${kind}-${String(seen.size).padStart(3, "0")}`;
    const tehai = JSON.stringify(values.map((value) => ({ kind: "pinzu", value })));
    rows.push(`('${id}', '${kind}', '${tehai}', '${JSON.stringify(furo)}')`);
  }
}

console.log(
  `INSERT OR IGNORE INTO chinitsu_question (id, kind, tehai, furo) VALUES\n${rows.join(",\n")};`,
);
