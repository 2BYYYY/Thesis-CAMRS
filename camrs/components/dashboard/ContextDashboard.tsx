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
  const { enabled, isLoading, setEnabled } = useQueueToggle();

  const connected = !contextError && !nowPlayingError && !nextUpError;

  return (
    <div className="max-w-md mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">AlJaToGi</h1>
        <QueueToggle   
          enabled={enabled ?? false}
          disabled={isLoading}
          onToggle={() => setEnabled(!enabled)} 
        />
      </div>

      <ConnectionBanner connected={connected} />

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">
          Current Context
        </h2>
        <ContextGrid context={context} />
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">
          Now Playing
        </h2>
        <SongCard song={nowPlaying} />
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">
          Up Next
        </h2>
        <SongCard song={nextUp} />
      </section>
    </div>
  );
}
