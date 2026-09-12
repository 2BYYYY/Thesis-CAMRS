import type { Song } from "@/types/camrs";

export function SongCard({
  song,
  variant = "main",
}: {
  song: Song | undefined;
  variant?: "main" | "mini";
}) {
  if (variant === "mini") {
    return (
      <div className="h-24 w-24 overflow-hidden rounded-2xl border-4 border-ink bg-surface-raised shadow-xl">
        {song?.album_art ? (
          <img
            src={song.album_art}
            alt={`${song.title} album art`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            <NoteIcon className="h-6 w-6" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      {song?.album_art ? (
        <img
          src={song.album_art}
          alt={`${song.title} album art`}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-surface text-muted">
          <NoteIcon className="h-12 w-12" />
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent p-5 pt-16">
        <div className="font-display text-2xl font-medium text-paper truncate">
          {song?.title ?? "Nothing queued"}
        </div>
        <div className="text-sm text-muted truncate">{song?.artist ?? "—"}</div>
      </div>
    </div>
  );
}

function NoteIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path d="M9 18V5l12-2v13" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  );
}