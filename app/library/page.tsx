"use client"

import useSWR from "swr"
import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { MobileNav } from "@/components/mobile-nav"
import { PlayerBar } from "@/components/player-bar"
import { SongRow } from "@/components/song-row"
import { SongCard } from "@/components/song-card"
import { EmptyLibrary } from "@/components/empty-library"
import { PlayerProvider } from "@/lib/player-context"
import { Skeleton } from "@/components/ui/skeleton"
import type { Song } from "@/lib/db"
import { LayoutGrid, List } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

const GENRES = ["All", "Pop", "Rock", "Hip-Hop", "R&B", "Electronic", "Jazz", "Classical", "Country", "Latin", "Other"]

function LibraryContent() {
  const [genre, setGenre] = useState("All")
  const [viewMode, setViewMode] = useState<"grid" | "list">("list")

  const apiUrl = genre === "All" ? "/api/songs" : `/api/songs?genre=${genre}`
  const { data: songs, isLoading } = useSWR<Song[]>(apiUrl, fetcher)

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 pb-40">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Your Library</h1>
        <div className="hidden sm:flex items-center gap-1 bg-secondary rounded-lg p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === "grid" ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === "list" ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Genre filter chips */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-none">
        {GENRES.map((g) => (
          <button
            key={g}
            onClick={() => setGenre(g)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              genre === g
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {!songs || songs.length === 0 ? (
        <EmptyLibrary />
      ) : viewMode === "list" ? (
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
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {songs.map((song) => (
            <SongCard key={song.id} song={song} queue={songs} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function LibraryPage() {
  return (
    <PlayerProvider>
      <div className="flex h-dvh bg-background overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          <LibraryContent />
        </main>
      </div>
      <PlayerBar />
      <MobileNav />
    </PlayerProvider>
  )
}
