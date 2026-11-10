export const QueueToggle = ({
  enabled,
  disabled,
  onToggle,
}: {
  enabled: boolean;
  disabled: boolean;
  onToggle: () => void;
}) => {
  return (
    <button
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={enabled}
      aria-label="Toggle context-aware queueing"
      className={`relative w-14 h-8 rounded-full transition-colors disabled:opacity-50 ${
        enabled
          ? "bg-aljatogi-green hover:bg-aljatogi-green-hover"
          : "bg-aljatogi-muted hover:bg-[#6a6a6a]"
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow transition-transform ${
          enabled ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );
};