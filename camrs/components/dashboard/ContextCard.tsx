export const ContextCard = ({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) => {
  return (
    <div
      className={`bg-spotify-card hover:bg-spotify-elevated transition-colors rounded-lg p-4 ${className}`}
    >
      <div className="text-xs font-medium text-spotify-subtext">{label}</div>
      <div className="mt-1 text-base font-bold text-white">{value}</div>
    </div>
  );
};