"use client"

import { createContext, useContext, useState, useRef, useCallback, useEffect, type ReactNode } from "react"
import type { Song } from "./db"

type PlayerState = {
  currentSong: Song | null
  isPlaying: boolean
  queue: Song[]
  currentTime: number
  duration: number
  volume: number
  isMuted: boolean
  isShuffled: boolean
  repeatMode: "off" | "all" | "one"
}

type PlayerContextType = PlayerState & {
  playSong: (song: Song, queue?: Song[]) => void
  togglePlay: () => void
  seekTo: (time: number) => void
  setVolume: (vol: number) => void
  toggleMute: () => void
  playNext: () => void
  playPrev: () => void
  toggleShuffle: () => void
  toggleRepeat: () => void
  audioRef: React.RefObject<HTMLAudioElement | null>
  videoRef: React.RefObject<HTMLVideoElement | null>
}

const PlayerContext = createContext<PlayerContextType | null>(null)

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PlayerState>({
    currentSong: null,
    isPlaying: false,
    queue: [],
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    isMuted: false,
    isShuffled: false,
    repeatMode: "off",
  })

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const getActiveMedia = useCallback(() => {
    if (state.currentSong?.file_type === "video") return videoRef.current
    return audioRef.current
  }, [state.currentSong?.file_type])

  const playSong = useCallback((song: Song, queue?: Song[]) => {
    setState((prev) => ({
      ...prev,
      currentSong: song,
      isPlaying: true,
      currentTime: 0,
      queue: queue || prev.queue,
    }))
    // Increment play count
    fetch(`/api/songs/${song.id}/play`, { method: "POST" }).catch(() => {})
  }, [])

  const togglePlay = useCallback(() => {
    const media = getActiveMedia()
    if (!media) return
    if (state.isPlaying) {
      media.pause()
    } else {
      media.play().catch(() => {})
    }
    setState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }))
  }, [state.isPlaying, getActiveMedia])

  const seekTo = useCallback(
    (time: number) => {
      const media = getActiveMedia()
      if (media) {
        media.currentTime = time
        setState((prev) => ({ ...prev, currentTime: time }))
      }
    },
    [getActiveMedia]
  )

  const setVolume = useCallback(
    (vol: number) => {
      const media = getActiveMedia()
      if (media) media.volume = vol
      setState((prev) => ({ ...prev, volume: vol, isMuted: vol === 0 }))
    },
    [getActiveMedia]
  )

  const toggleMute = useCallback(() => {
    const media = getActiveMedia()
    if (media) {
      media.muted = !state.isMuted
    }
    setState((prev) => ({ ...prev, isMuted: !prev.isMuted }))
  }, [state.isMuted, getActiveMedia])

  const playNext = useCallback(() => {
    if (!state.currentSong || state.queue.length === 0) return
    const currentIndex = state.queue.findIndex((s) => s.id === state.currentSong!.id)
    let nextIndex: number
    if (state.isShuffled) {
      nextIndex = Math.floor(Math.random() * state.queue.length)
    } else {
      nextIndex = (currentIndex + 1) % state.queue.length
    }
    if (nextIndex < state.queue.length) {
      playSong(state.queue[nextIndex])
    }
  }, [state.currentSong, state.queue, state.isShuffled, playSong])

  const playPrev = useCallback(() => {
    if (!state.currentSong || state.queue.length === 0) return
    const currentIndex = state.queue.findIndex((s) => s.id === state.currentSong!.id)
    const prevIndex = currentIndex <= 0 ? state.queue.length - 1 : currentIndex - 1
    playSong(state.queue[prevIndex])
  }, [state.currentSong, state.queue, playSong])

  const toggleShuffle = useCallback(() => {
    setState((prev) => ({ ...prev, isShuffled: !prev.isShuffled }))
  }, [])

  const toggleRepeat = useCallback(() => {
    setState((prev) => ({
      ...prev,
      repeatMode: prev.repeatMode === "off" ? "all" : prev.repeatMode === "all" ? "one" : "off",
    }))
  }, [])

  // Sync audio element
  useEffect(() => {
    const media = getActiveMedia()
    if (!media || !state.currentSong) return

    const handleTimeUpdate = () => {
      setState((prev) => ({ ...prev, currentTime: media.currentTime }))
    }
    const handleLoadedMetadata = () => {
      setState((prev) => ({ ...prev, duration: media.duration }))
      media.volume = state.volume
      media.muted = state.isMuted
    }
    const handleEnded = () => {
      if (state.repeatMode === "one") {
        media.currentTime = 0
        media.play().catch(() => {})
      } else if (state.repeatMode === "all" || state.queue.length > 0) {
        playNext()
      } else {
        setState((prev) => ({ ...prev, isPlaying: false }))
      }
    }

    media.addEventListener("timeupdate", handleTimeUpdate)
    media.addEventListener("loadedmetadata", handleLoadedMetadata)
    media.addEventListener("ended", handleEnded)

    return () => {
      media.removeEventListener("timeupdate", handleTimeUpdate)
      media.removeEventListener("loadedmetadata", handleLoadedMetadata)
      media.removeEventListener("ended", handleEnded)
    }
  }, [state.currentSong, state.volume, state.isMuted, state.repeatMode, getActiveMedia, playNext, state.queue.length])

  // Auto-play when song changes
  useEffect(() => {
    if (!state.currentSong) return
    const media = getActiveMedia()
    if (media) {
      media.load()
      if (state.isPlaying) {
        media.play().catch(() => {})
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentSong?.id])

  return (
    <PlayerContext.Provider
      value={{
        ...state,
        playSong,
        togglePlay,
        seekTo,
        setVolume,
        toggleMute,
        playNext,
        playPrev,
        toggleShuffle,
        toggleRepeat,
        audioRef,
        videoRef,
      }}
    >
      {children}
      <audio ref={audioRef} src={state.currentSong?.file_type === "audio" ? state.currentSong.file_url : undefined} preload="metadata" />
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider")
  return ctx
}
