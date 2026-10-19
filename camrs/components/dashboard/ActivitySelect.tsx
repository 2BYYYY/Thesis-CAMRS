import { Activity_Options, type Activity } from "@/types/camrs";

export function ActivitySelect({
  activity,
  disabled,
  onChange,
}: {
  activity: Activity | undefined;
  disabled: boolean;
  onChange: (activity: Activity) => void;
}) {
  return (
    <select
      value={activity ?? ""}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value as Activity)}
      aria-label="Current activity"
      className="w-full bg-gray-100 rounded-lg p-2 text-sm font-medium disabled:opacity-50"
    >
      {!activity && <option value="" disabled>Loading…</option>}
      {Activity_Options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}