import { redirect } from "@tanstack/solid-router";
import type { ClientResponse } from "hono/client";

export async function fetchOrGoHome<T>(request: Promise<ClientResponse<T>>): Promise<T> {
  const res = await request;
  if (!res.ok) throw redirect({ to: "/" });
  return (await res.json()) as T;
}
