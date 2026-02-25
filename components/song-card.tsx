"use client"

import { Play, Pause, Music2, Video } from "lucide-react"
import { usePlayer } from "@/lib/player-context"
import { formatDuration, formatPlays } from "@/lib/format"
import type { Song } from "@/lib/db"

export function SongCard({ song, queue }: { song: Song; queue?: Song[] }) {
  const { currentSong, isPlaying, playSong, togglePlay } = usePlayer()
  const isCurrentSong = currentSong?.id === song.id
  const isActive = isCurrentSong && isPlaying

  function handleClick() {
    if (isCurrentSong) {
      togglePlay()
    } else {
      playSong(song, queue)
    }
  }

  return (
    <button
      onClick={handleClick}
      className="group flex flex-col gap-2 p-3 rounded-xl bg-card hover:bg-secondary/60 transition-all duration-200 text-left w-full cursor-pointer"
    >
      <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-secondary">
        {song.cover_url ? (
          <img
            src={song.cover_url}
            alt={`${song.title} cover`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-secondary">
            {song.file_type === "video" ? (
              <Video className="w-10 h-10 text-muted-foreground" />
            ) : (
              <Music2 className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
        )}
        <div
          className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
            isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg">
            {isActive ? (
              <Pause className="w-5 h-5 text-primary-foreground" />
            ) : (
              <Play className="w-5 h-5 text-primary-foreground ml-0.5" />
            )}
          </div>
        </div>
        {song.file_type === "video" && (
          <span className="absolute top-2 right-2 bg-black/70 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded text-foreground">
            Video
          </span>
        )}
      </div>
      <div className="flex flex-col gap-0.5 min-w-0">
        <span
          className={`text-sm font-semibold truncate ${
            isCurrentSong ? "text-primary" : "text-foreground"
          }`}
        >
          {song.title}
        </span>
        <span className="text-xs text-muted-foreground truncate">{song.artist}</span>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
          {song.duration > 0 && <span>{formatDuration(song.duration)}</span>}
          {song.plays > 0 && (
            <>
              <span className="w-0.5 h-0.5 rounded-full bg-muted-foreground" />
              <span>{formatPlays(song.plays)} plays</span>
            </>
          )}
        </div>
      </div>
    </button>
  )
}
