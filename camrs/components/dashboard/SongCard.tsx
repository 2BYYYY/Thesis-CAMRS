import type { Song } from "@/types/camrs";

export const SongCard = ({ song }: { song: Song | undefined }) => {
  return (
    <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-3">
      {song?.album_art ? (
        <img
          src={song.album_art}
          alt={`${song.title} album art`}
          className="w-12 h-12 rounded object-cover"
        />
      ) : (
        <div className="w-12 h-12 rounded bg-gray-300" />
      )}
      <div>
        <div className="font-medium">{song?.title ?? "—"}</div>
        <div className="text-gray-500 text-sm">{song?.artist ?? "—"}</div>
      </div>
    </div>
  );
}
