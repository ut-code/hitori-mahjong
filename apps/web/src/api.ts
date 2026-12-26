import type { AppType } from "@hitori-mahjong/server";
import { hc } from "hono/client";

export const api = hc<AppType>("/").api;
