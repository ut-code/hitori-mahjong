import { createMiddleware } from "hono/factory";
import { getSessionUserId } from "./auth";
import { GameError } from "./game";

export const requireUser = createMiddleware<{ Variables: { userId: string } }>(async (c, next) => {
  const userId = await getSessionUserId(c.req.raw.headers);
  if (!userId) throw new GameError("Unauthorized", 401);
  c.set("userId", userId);
  await next();
});
