import { useState } from "react";
import { postToggle } from "@/lib/api";

export function useQueueToggle(initial = true) {
  const [enabled, setEnabled] = useState(initial);
  const [isToggling, setIsToggling] = useState(false);

  async function toggle() {
    const next = !enabled;
    setIsToggling(true);
    try {
      await postToggle(next);
      setEnabled(next);
    } catch {
      // Backend rejected the toggle — leave state unchanged so the UI
      // reflects what's actually running rather than what the user clicked.
    } finally {
      setIsToggling(false);
    }
  }

  return { enabled, isToggling, toggle };
}
