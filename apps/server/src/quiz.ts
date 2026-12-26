import { sValidator } from "@hono/standard-validator";
import {
  type ChinitsuQuizKind,
  generateChinitsuQuiz,
  gradeIishanten,
  gradeMachi,
} from "@hitori-mahjong/core/chinitsu";
import { and, count, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { getDB } from "./db";
import { chinitsuQuiz } from "./db/schema";
import { GameError } from "./game";
import { requireUser } from "./middleware";

const kindSchema = v.picklist(["machi", "iishanten"]);
const tileValue = v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(9));

const answerSchema = v.variant("kind", [
  v.object({ kind: v.literal("machi"), waits: v.array(tileValue) }),
  v.object({ kind: v.literal("iishanten"), discard: tileValue }),
]);

type Stats = Record<ChinitsuQuizKind, { answered: number; correct: number }>;

export const quiz = new Hono()
  .use(requireUser)
  .post("/chinitsu", sValidator("json", v.object({ kind: kindSchema })), async (c) => {
    const { kind } = c.req.valid("json");
    const { suit, values } = generateChinitsuQuiz(kind);
    const tehai = values.map((value) => ({ kind: suit, value }));
    const [row] = await getDB()
      .insert(chinitsuQuiz)
      .values({ userId: c.var.userId, kind, tehai })
      .returning({ id: chinitsuQuiz.id });
    return c.json({ id: row.id, kind, tehai });
  })
  .post("/chinitsu/:id/answer", sValidator("json", answerSchema), async (c) => {
    const db = getDB();
    const answer = c.req.valid("json");
    const row = await db
      .select()
      .from(chinitsuQuiz)
      .where(and(eq(chinitsuQuiz.id, c.req.param("id")), eq(chinitsuQuiz.userId, c.var.userId)))
      .get();
    if (!row) throw new GameError("Quiz not found", 404);
    if (row.answeredAt) throw new GameError("Quiz already answered", 409);
    if (row.kind !== answer.kind) throw new GameError("Quiz kind mismatch");

    const values = row.tehai.map((hai) => hai.value as number);
    const result =
      answer.kind === "machi"
        ? { kind: "machi" as const, ...gradeMachi(values, answer.waits) }
        : { kind: "iishanten" as const, ...gradeIishanten(values, answer.discard) };

    await db
      .update(chinitsuQuiz)
      .set({
        answer: answer.kind === "machi" ? answer.waits : [answer.discard],
        isCorrect: result.isCorrect,
        answeredAt: new Date(),
      })
      .where(eq(chinitsuQuiz.id, row.id));
    return c.json(result);
  })
  .get("/chinitsu/stats", async (c) => {
    const rows = await getDB()
      .select({
        kind: chinitsuQuiz.kind,
        answered: count(chinitsuQuiz.answeredAt),
        correct: sql<number>`coalesce(sum(${chinitsuQuiz.isCorrect}), 0)`,
      })
      .from(chinitsuQuiz)
      .where(eq(chinitsuQuiz.userId, c.var.userId))
      .groupBy(chinitsuQuiz.kind);
    const stats: Stats = {
      machi: { answered: 0, correct: 0 },
      iishanten: { answered: 0, correct: 0 },
    };
    for (const row of rows)
      stats[row.kind] = { answered: row.answered, correct: Number(row.correct) };
    return c.json(stats);
  });
