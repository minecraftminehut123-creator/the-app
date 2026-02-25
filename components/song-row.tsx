"use client"

import { Play, Pause, Music2, Video } from "lucide-react"
import { usePlayer } from "@/lib/player-context"
import { formatDuration, formatPlays } from "@/lib/format"
import type { Song } from "@/lib/db"

export function SongRow({ song, index, queue }: { song: Song; index: number; queue?: Song[] }) {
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
      className="group flex items-center gap-4 px-4 py-3 rounded-lg hover:bg-secondary/60 transition-colors w-full text-left cursor-pointer"
    >
      <div className="w-8 text-center">
        <span className={`text-sm ${isCurrentSong ? "text-primary font-bold" : "text-muted-foreground"} group-hover:hidden`}>
          {index + 1}
        </span>
        <span className="hidden group-hover:inline">
          {isActive ? (
            <Pause className="w-4 h-4 text-primary mx-auto" />
          ) : (
            <Play className="w-4 h-4 text-foreground mx-auto" />
          )}
        </span>
      </div>

      <div className="w-10 h-10 rounded bg-secondary overflow-hidden shrink-0">
        {song.cover_url ? (
          <img src={song.cover_url} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {song.file_type === "video" ? (
              <Video className="w-4 h-4 text-muted-foreground" />
            ) : (
              <Music2 className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col min-w-0 flex-1">
        <span className={`text-sm font-medium truncate ${isCurrentSong ? "text-primary" : "text-foreground"}`}>
          {song.title}
        </span>
        <span className="text-xs text-muted-foreground truncate">{song.artist}</span>
      </div>

      <div className="hidden sm:block text-xs text-muted-foreground truncate max-w-32">
        {song.album || "-"}
      </div>

      <div className="hidden md:block text-xs text-muted-foreground w-20 text-right">
        {formatPlays(song.plays)}
      </div>

      <div className="text-xs text-muted-foreground w-12 text-right">
        {song.duration > 0 ? formatDuration(song.duration) : "-"}
      </div>
    </button>
  )
}
