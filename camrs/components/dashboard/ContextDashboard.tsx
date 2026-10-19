"use client";

import { useCallback } from "react";
import { useCurrentContext } from "@/hooks/useCurrentContext";
import { useNowPlaying } from "@/hooks/useNowPlaying";
import { useRefreshBeforeSongEnds } from "@/hooks/useRefreshBeforeSongEnds";
import { ContextGrid } from "@/components/dashboard/ContextGrid";
import { SongCard } from "@/components/dashboard/SongCard";
import { QueueToggle } from "@/components/dashboard/QueueToggle";
import { ConnectionBanner } from "@/components/dashboard/ConnectionBanner";
import { useQueueToggle } from "@/hooks/useQueueToggle"
import { useActivity } from "@/hooks/useActivity";
import { ActivitySelect } from "@/components/dashboard/ActivitySelect";
import { postRecommend } from "@/lib/api";

export const ContextDashboard = () => {
  const { enabled, isLoading, setEnabled } = useQueueToggle();
  const { context, error: contextError, refresh: refreshContext } = useCurrentContext();
  const { activity, isLoading: activityLoading, setActivity } = useActivity();
  const { song: nowPlaying, error: nowPlayingError, refresh: refreshNowPlaying } = useNowPlaying(enabled);

  const connected = !contextError && !nowPlayingError;

  const refreshAll = useCallback(async () => {
    refreshNowPlaying();
    await refreshContext(); // GET: wait until fresh factors are saved on the server

    if (!nowPlaying?.id) return;
    try {
      const result = await postRecommend(nowPlaying.id); // POST: pick and queue
      console.log("recommend result:", result);
    } catch (err) {
      console.error("recommend failed:", err);
    }
  }, [refreshNowPlaying, refreshContext, nowPlaying?.id]);

  useRefreshBeforeSongEnds(nowPlaying, refreshAll);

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
          Activity
        </h2>
          <ActivitySelect
            activity={activity}
            disabled={activityLoading}
            onChange={setActivity}
          />
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-500 uppercase mb-2">
          Now Playing
        </h2>
        <SongCard song={nowPlaying} />
      </section>
    </div>
  );
}