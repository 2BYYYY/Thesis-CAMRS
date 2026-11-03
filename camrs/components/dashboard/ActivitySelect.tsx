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
    <select
      value={activity ?? ""}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as Activity)}
      aria-label="Current activity"
      className="w-full bg-spotify-elevated text-white rounded-md p-3 text-sm font-bold border border-transparent hover:border-spotify-muted focus:border-spotify-green disabled:opacity-50 transition-colors"
    >
      {!activity && <option value="" disabled>Loading…</option>}
      {Activity_Options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
};