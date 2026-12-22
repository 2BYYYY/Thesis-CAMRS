import { ChevronDown } from "lucide-react";
import { Activity_Options, type Activity } from "@/types/camrs";

export const ActivitySelect = ({
  activity,
  disabled,
  onChange,
}: {
  activity: Activity | undefined;
  disabled: boolean;
  onChange: (activity: Activity) => void;
}) => {
  return (
    <div className="relative">
      <select
        value={activity ?? ""}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as Activity)}
        aria-label="Current activity"
        className="w-full
                  appearance-none
                  bg-aljatogi-card
                  text-aljatogi-white
                  rounded-md
                  p-3
                  text-sm
                  font-bold
                  border
                  border-transparent
                  hover:border-aljatogi-muted
                  focus:border-aljatogi-green
                  disabled:opacity-50
                  transition-colors"
      >
        {!activity && <option value="" disabled>Loading…</option>}
        {Activity_Options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>

      <ChevronDown className="pointer-events-none 
                              absolute 
                              right-5 
                              top-4 
                              h-4 
                              w-4 
                              text-aljatogi-white" />
    </div>
  );
};