import { redirect } from "@tanstack/solid-router";
import type { ClientResponse } from "hono/client";
import type { StatusCode, SuccessStatusCode } from "hono/utils/http-status";

type SuccessBody<R> =
  R extends ClientResponse<infer T, infer S, string>
    ? S extends SuccessStatusCode
      ? T
      : never
    : never;

export async function fetchOrGoHome<R extends ClientResponse<unknown, StatusCode, string>>(
  request: Promise<R>,
): Promise<SuccessBody<R>> {
  const res = await request;
  if (!res.ok) throw redirect({ to: "/" });
  return (await res.json()) as SuccessBody<R>;
}
