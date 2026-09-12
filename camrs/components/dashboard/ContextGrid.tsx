import { ContextCard } from "./ContextCard";
import type { DashboardContext } from "@/types/camrs";

export function ContextGrid({ context }: { context: DashboardContext | undefined }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <ContextCard label="Heart rate" value={context ? `${context.heart_rate ?? "—"} bpm` : "—"} />
      <ContextCard label="Activity level" value={context?.activity_level ?? "—"} />
      <ContextCard label="Time of day" value={context?.time_of_day ?? "—"} />
      <ContextCard label="Weather" value={context?.weather ?? "—"} />
      <ContextCard label="Activity" value={context?.activity ?? "—"} className="col-span-2" />
    </div>
  );
}