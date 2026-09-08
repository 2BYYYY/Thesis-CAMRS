export function ConnectionBanner({ connected }: { connected: boolean }) {
  if (connected) return null;

  return (
    <div className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
      Can't reach the backend right now — showing placeholder data.
    </div>
  );
}
