"use client"

import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
  Music2,
  Video,
  Maximize2,
  Minimize2,
} from "lucide-react"
import { useState } from "react"
import { usePlayer } from "@/lib/player-context"
import { formatDuration } from "@/lib/format"
import { Slider } from "@/components/ui/slider"

export function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffled,
    repeatMode,
    togglePlay,
    seekTo,
    setVolume,
    toggleMute,
    playNext,
    playPrev,
    toggleShuffle,
    toggleRepeat,
    videoRef,
  } = usePlayer()

  const [showVideo, setShowVideo] = useState(false)

  if (!currentSong) return null

  const isVideo = currentSong.file_type === "video"

  return (
    <>
      {/* Expanded video overlay */}
      {isVideo && showVideo && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="flex-1 flex items-center justify-center">
            <video
              ref={videoRef}
              src={currentSong.file_url}
              className="max-w-full max-h-full"
              playsInline
            />
          </div>
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded bg-secondary overflow-hidden">
                {currentSong.cover_url ? (
                  <img src={currentSong.cover_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Video className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div>
                <div className="text-sm font-medium text-foreground">{currentSong.title}</div>
                <div className="text-xs text-muted-foreground">{currentSong.artist}</div>
              </div>
            </div>
            <button onClick={() => setShowVideo(false)} className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              <Minimize2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom player bar */}
      <div className="fixed bottom-0 md:bottom-0 left-0 right-0 z-30 bg-card border-t border-border mb-[52px] md:mb-0">
        {/* Progress bar */}
        <div className="px-4 pt-2">
          <Slider
            value={[currentTime]}
            max={duration || 100}
            step={0.1}
            onValueChange={([v]) => seekTo(v)}
            className="h-1 cursor-pointer"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-muted-foreground">{formatDuration(currentTime)}</span>
            <span className="text-[10px] text-muted-foreground">{formatDuration(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 pb-3">
          {/* Song info */}
          <div className="flex items-center gap-3 min-w-0 w-1/3">
            <div className="w-10 h-10 rounded bg-secondary overflow-hidden shrink-0">
              {currentSong.cover_url ? (
                <img src={currentSong.cover_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  {isVideo ? (
                    <Video className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <Music2 className="w-4 h-4 text-muted-foreground" />
                  )}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-foreground truncate">{currentSong.title}</div>
              <div className="text-xs text-muted-foreground truncate">{currentSong.artist}</div>
            </div>
          </div>

          {/* Playback controls */}
          <div className="flex items-center gap-2">
            <button onClick={toggleShuffle} className={`hidden sm:block p-2 transition-colors cursor-pointer ${isShuffled ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
              <Shuffle className="w-4 h-4" />
            </button>
            <button onClick={playPrev} className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-foreground flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-background" />
              ) : (
                <Play className="w-5 h-5 text-background ml-0.5" />
              )}
            </button>
            <button onClick={playNext} className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              <SkipForward className="w-5 h-5" />
            </button>
            <button onClick={toggleRepeat} className={`hidden sm:block p-2 transition-colors cursor-pointer ${repeatMode !== "off" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
              {repeatMode === "one" ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
            </button>
          </div>

          {/* Volume + video toggle */}
          <div className="hidden sm:flex items-center gap-2 w-1/3 justify-end">
            {isVideo && (
              <button onClick={() => setShowVideo(!showVideo)} className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                <Maximize2 className="w-4 h-4" />
              </button>
            )}
            <button onClick={toggleMute} className="p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <Slider
              value={[isMuted ? 0 : volume]}
              max={1}
              step={0.01}
              onValueChange={([v]) => setVolume(v)}
              className="w-24 cursor-pointer"
            />
          </div>
        </div>

        {/* Hidden video element for when video is minimized */}
        {isVideo && !showVideo && (
          <video
            ref={videoRef}
            src={currentSong.file_url}
            className="hidden"
            playsInline
          />
        )}
      </div>
    </>
  )
}
