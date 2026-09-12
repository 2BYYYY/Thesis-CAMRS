"use client";

import { useCurrentContext } from "@/hooks/useCurrentContext";
import { useNowPlaying } from "@/hooks/useNowPlaying";
import { useNextUp } from "@/hooks/useNextUp";
import { useQueueToggle } from "@/hooks/useQueueToggle";
import { ContextGrid } from "./ContextGrid";
import { SongCard } from "./SongCard";
import { QueueToggle } from "./QueueToggle";
import { ConnectionBanner } from "./ConnectionBanner";

export function ContextDashboard() {
  const { context, error: contextError } = useCurrentContext();
  const { song: nowPlaying, error: nowPlayingError } = useNowPlaying();
  const { song: nextUp, error: nextUpError } = useNextUp();
  const { enabled, isToggling, toggle } = useQueueToggle();

  const connected = !contextError && !nowPlayingError && !nextUpError;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-sm px-4 pb-10 pt-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-paper">
            aljatogi
          </h1>
          <p className="text-xs text-muted">{today}</p>
        </div>
        <QueueToggle enabled={enabled} disabled={isToggling} onToggle={toggle} />
      </div>

      {!connected && (
        <div className="mt-6">
          <ConnectionBanner connected={connected} />
        </div>
      )}

      <div className="relative mt-6 aspect-[3/4] w-full overflow-hidden rounded-[2rem] bg-surface">
        <SongCard song={nowPlaying} variant="main" />
        <div className="absolute left-4 top-4">
          <SongCard song={nextUp} variant="mini" />
        </div>
        <span className="absolute right-4 top-4 rounded-full bg-signal px-3 py-1 text-xs font-semibold text-ink">
          Now
        </span>
      </div>
      <p className="mt-2 pl-1 text-xs text-muted">Up next, in the corner</p>

      <section className="mt-8">
        <h2 className="mb-3 font-display text-sm font-medium text-paper">
          Your context right now
        </h2>
        <ContextGrid context={context} />
      </section>
    </div>
  );
}