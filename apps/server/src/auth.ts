import { env } from "cloudflare:workers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { anonymous } from "better-auth/plugins";
import { getDB } from "./db";
import * as schema from "./db/schema";

export function getAuth() {
  const auth = betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    // PR previews are served from per-version workers.dev subdomains, not BETTER_AUTH_URL
    trustedOrigins: ["https://*-hitori-mahjong.tknkaa.workers.dev"],
    database: drizzleAdapter(getDB(), {
      provider: "sqlite",
      schema: schema,
    }),
    plugins: [anonymous()],
  });
  return auth;
}

export async function getSessionUserId(headers: Headers): Promise<string | null> {
  const session = await getAuth().api.getSession({ headers });
  return session?.user.id ?? null;
}
