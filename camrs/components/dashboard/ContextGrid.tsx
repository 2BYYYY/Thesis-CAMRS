import { ContextCard } from "./ContextCard";
import type { DashboardContext } from "@/types/camrs";

export function ContextGrid({ context }: { context: DashboardContext | undefined }) {
  return (
    <div className="grid grid-cols-2 gap-3 text-sm">
      <ContextCard label="Heart Rate" value={context ? `${context.heart_rate ?? "—"} bpm` : "—"} />
      <ContextCard label="Activity Level" value={context?.activity_level ?? "—"} />
      <ContextCard label="Time of Day" value={context?.heart_rate_time ?? "—"} />
      <ContextCard label="Weather" value={context?.weather ?? "—"} />
      <ContextCard label="Activity" value={context?.named_activity ?? "—"} className="col-span-2" />
    </div>
  );
}