import "server-only";
import type { gatherContext } from "@/lib/server/context";

type Ctx = Awaited<ReturnType<typeof gatherContext>>;

let latest: Ctx | null = null;

export function setLatestContext(value: Ctx) {
  latest = value;
  return value;
}

export function getLatestContext() {
  return latest;
}