"use client"

import { useState, useCallback } from "react"
import useSWR from "swr"
import { Search } from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { MobileNav } from "@/components/mobile-nav"
import { PlayerBar } from "@/components/player-bar"
import { SongRow } from "@/components/song-row"
import { PlayerProvider } from "@/lib/player-context"
import { Input } from "@/components/ui/input"
import type { Song } from "@/lib/db"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function SearchContent() {
  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")

  const debounceRef = useCallback(
    (() => {
      let timeout: NodeJS.Timeout
      return (value: string) => {
        clearTimeout(timeout)
        timeout = setTimeout(() => setDebouncedQuery(value), 300)
      }
    })(),
    []
  )

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value
    setQuery(value)
    debounceRef(value)
  }

  const { data: songs } = useSWR<Song[]>(
    debouncedQuery ? `/api/songs?search=${encodeURIComponent(debouncedQuery)}` : null,
    fetcher
  )

  return (
    <div className="p-4 md:p-6 pb-40">
      <h1 className="text-2xl font-bold text-foreground mb-6">Search</h1>
      <div className="relative max-w-lg mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          value={query}
          onChange={handleChange}
          placeholder="Search songs, artists, albums..."
          className="pl-10 bg-secondary border-none text-foreground placeholder:text-muted-foreground h-12 rounded-full text-sm"
        />
      </div>

      {!debouncedQuery && (
        <div className="flex flex-col items-center justify-center py-16">
          <Search className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground text-sm">Search for songs, artists, or albums</p>
        </div>
      )}

      {debouncedQuery && songs && songs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-muted-foreground text-sm">
            {"No results found for "}
            <span className="text-foreground font-medium">{`"${debouncedQuery}"`}</span>
          </p>
        </div>
      )}

      {songs && songs.length > 0 && (
        <div className="flex flex-col">
          <div className="flex items-center gap-4 px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b border-border mb-1">
            <div className="w-8 text-center">#</div>
            <div className="w-10" />
            <div className="flex-1">Title</div>
            <div className="hidden sm:block w-32">Album</div>
            <div className="hidden md:block w-20 text-right">Plays</div>
            <div className="w-12 text-right">Time</div>
          </div>
          {songs.map((song, i) => (
            <SongRow key={song.id} song={song} index={i} queue={songs} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <PlayerProvider>
      <div className="flex h-dvh bg-background overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          <SearchContent />
        </main>
      </div>
      <PlayerBar />
      <MobileNav />
    </PlayerProvider>
  )
}
