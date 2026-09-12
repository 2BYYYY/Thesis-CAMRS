export function ConnectionBanner({ connected }: { connected: boolean }) {
  if (connected) return null;

  return (
    <div className="flex items-center gap-2 rounded-full bg-surface-raised px-4 py-2 text-sm text-signal">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
      Can&apos;t reach the backend — showing placeholder data
    </div>
  );
}