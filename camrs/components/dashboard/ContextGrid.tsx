import { ContextCard } from "./ContextCard";
import type { DashboardContext } from "@/types/camrs";

export function ContextGrid({ context }: { context: DashboardContext | undefined }) {
  return (
    <div className="grid grid-cols-2 gap-3 text-sm">
      <ContextCard label="Heart Rate" value={context ? `${context.googlehealth_B ?? "—"} bpm` : "—"} />
      <ContextCard label="Activity Level" value={context?.googlehealth_AL ?? "—"} />
      <ContextCard label="Time of Day" value={context?.googlehealth_T ?? "—"} />
      <ContextCard label="Weather" value={context?.openweather_W ?? "—"} />
      <ContextCard label="Activity" value={context?.camrs_A ?? "—"} className="col-span-2" />
    </div>
  );
}