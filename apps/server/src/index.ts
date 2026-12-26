import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import { csrf } from "hono/csrf";
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import * as v from "valibot";
import { getAuth, getSessionUserId } from "./auth";
import { getDB } from "./db";
import {
  GameError,
  getGameOverData,
  getGameState,
  getScoreData,
  performAgari,
  performRyukyoku,
  startNewGame,
  tedashi,
  toGameState,
  tsumogiri,
} from "./game";

const discardSchema = v.variant("intent", [
  v.object({
    intent: v.literal("tedashi"),
    index: v.pipe(v.number(), v.integer(), v.minValue(0)),
  }),
  v.object({ intent: v.literal("tsumogiri") }),
]);

const finishKyokuSchema = v.object({
  intent: v.picklist(["agari", "ryukyoku"]),
});

const game = new Hono<{ Variables: { userId: string } }>()
  .use(csrf())
  .use(async (c, next) => {
    const userId = await getSessionUserId(c.req.raw.headers);
    if (!userId) throw new GameError("Unauthorized", 401);
    c.set("userId", userId);
    await next();
  })
  .post("/start", async (c) => {
    await startNewGame(getDB(), c.var.userId);
    return c.body(null, 204);
  })
  .get("/play", async (c) => {
    const state = await getGameState(getDB(), c.var.userId);
    if (!state) throw new GameError("Game not found", 404);
    return c.json(toGameState(state));
  })
  .post("/discard", sValidator("json", discardSchema), async (c) => {
    const db = getDB();
    const userId = c.var.userId;
    const discard = c.req.valid("json");
    const state = await getGameState(db, userId);
    // 流局後に古い画面から打牌が届くと残りツモが負になるため、ここで弾く
    if (state && state.remainTsumo <= 0) throw new GameError("Ryukyoku already reached");
    if (discard.intent === "tedashi") await tedashi(db, userId, discard.index);
    else await tsumogiri(db, userId);
    const latest = await getGameState(db, userId);
    if (!latest) throw new GameError("Game not found", 404);
    return c.json(toGameState(latest));
  })
  .post("/finish", sValidator("json", finishKyokuSchema), async (c) => {
    const db = getDB();
    const { intent } = c.req.valid("json");
    const result =
      intent === "agari"
        ? await performAgari(db, c.var.userId)
        : await performRyukyoku(db, c.var.userId);
    return c.json(result);
  })
  .get("/gameover", async (c) => c.json(await getGameOverData(getDB(), c.var.userId)))
  .get("/score", async (c) => c.json(await getScoreData(getDB(), c.var.userId)));

const app = new Hono()
  .basePath("/api")
  .on(["GET", "POST"], "/auth/*", (c) => getAuth().handler(c.req.raw))
  .route("/game", game)
  .onError((err, c) => {
    if (err instanceof HTTPException) return err.getResponse();
    if (err instanceof GameError) {
      return c.json({ error: err.message }, err.status as ContentfulStatusCode);
    }
    console.error(err);
    return c.json({ error: "Internal Server Error" }, 500);
  });

export type AppType = typeof app;
export default app;
