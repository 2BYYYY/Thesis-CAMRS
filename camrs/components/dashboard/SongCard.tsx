import type { Song } from "@/types/camrs";

export const SongCard = ({ song }: { song: Song | undefined }) => {
  return (
    <div className="flex items-center gap-4 bg-aljatogi-card hover:bg-aljatogi-elevated transition-colors rounded-lg p-4">
      {song?.album_art ? (
        <img
          src={song.album_art}
          alt={`${song.title} album art`}
          className="w-16 h-16 rounded-md object-cover shadow-lg shadow-black/50"
        />
      ) : (
        <div className="w-16 h-16 rounded-md bg-aljatogi-card" />
      )}
      <div className="min-w-0">
        <div className="font-bold text-aljatogi-white truncate">{song?.title ?? "—"}</div>
        <div className="text-aljatogi-subtext text-sm truncate">{song?.artist ?? "—"}</div>
      </div>
    </div>
  );
};