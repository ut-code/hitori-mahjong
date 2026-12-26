import { sValidator } from "@hono/standard-validator";
import { gradeIishanten, gradeMachi } from "@hitori-mahjong/core/chinitsu";
import { and, count, eq, inArray, ne, sql } from "drizzle-orm";
import { Hono } from "hono";
import * as v from "valibot";
import { getDB } from "./db";
import { chinitsuAnswer, chinitsuQuestion } from "./db/schema";
import { GameError } from "./game";
import { requireUser } from "./middleware";

const QUESTIONS_PER_SET = 10;

const tileValue = v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(9));

const answerSchema = v.variant("kind", [
  v.object({ kind: v.literal("machi"), waits: v.array(tileValue) }),
  v.object({ kind: v.literal("iishanten"), discard: tileValue }),
]);

const ratesSchema = v.object({
  questionIds: v.pipe(v.array(v.string()), v.maxLength(QUESTIONS_PER_SET)),
});

export const quiz = new Hono()
  .use(requireUser)
  .post("/chinitsu/start", async (c) => {
    const questions = await getDB()
      .select()
      .from(chinitsuQuestion)
      .orderBy(sql`RANDOM()`)
      .limit(QUESTIONS_PER_SET);
    return c.json(questions);
  })
  .post("/chinitsu/:id/answer", sValidator("json", answerSchema), async (c) => {
    const db = getDB();
    const answer = c.req.valid("json");
    const question = await db
      .select()
      .from(chinitsuQuestion)
      .where(eq(chinitsuQuestion.id, c.req.param("id")))
      .get();
    if (!question) throw new GameError("Question not found", 404);
    if (question.kind !== answer.kind) throw new GameError("Question kind mismatch");

    const target = { tehai: question.tehai.map((hai) => hai.value as number), furo: question.furo };
    const result =
      answer.kind === "machi"
        ? { kind: "machi" as const, ...gradeMachi(target, answer.waits) }
        : { kind: "iishanten" as const, ...gradeIishanten(target, answer.discard) };

    await db.insert(chinitsuAnswer).values({
      userId: c.var.userId,
      questionId: question.id,
      answer: answer.kind === "machi" ? answer.waits : [answer.discard],
      isCorrect: result.isCorrect,
    });
    return c.json(result);
  })
  .post("/chinitsu/rates", sValidator("json", ratesSchema), async (c) => {
    const { questionIds } = c.req.valid("json");
    const rates: Record<string, { answered: number; correct: number }> = {};
    if (questionIds.length === 0) return c.json(rates);
    const rows = await getDB()
      .select({
        questionId: chinitsuAnswer.questionId,
        answered: count(),
        correct: sql<number>`coalesce(sum(${chinitsuAnswer.isCorrect}), 0)`,
      })
      .from(chinitsuAnswer)
      .where(
        and(
          inArray(chinitsuAnswer.questionId, questionIds),
          ne(chinitsuAnswer.userId, c.var.userId),
        ),
      )
      .groupBy(chinitsuAnswer.questionId);
    for (const row of rows)
      rates[row.questionId] = { answered: row.answered, correct: Number(row.correct) };
    return c.json(rates);
  });
