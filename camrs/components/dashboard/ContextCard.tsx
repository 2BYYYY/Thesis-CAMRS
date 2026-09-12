export function ContextCard({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-surface p-4 ${className}`}>
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-1 font-display text-lg font-medium text-paper truncate">
        {value}
      </div>
    </div>
  );
}