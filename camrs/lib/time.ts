export const to12Hour = (hhmm?: string | null, withPeriod = false): string => {
  if (!hhmm) return "--:--";
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const time = `${h % 12 || 12}:${String(m).padStart(2, "0")}`;
  return withPeriod ? `${time} ${h >= 12 ? "pm" : "am"}` : time;
};