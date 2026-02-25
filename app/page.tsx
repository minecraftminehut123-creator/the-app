"use client"

import useSWR from "swr"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { MobileNav } from "@/components/mobile-nav"
import { PlayerBar } from "@/components/player-bar"
import { SongCard } from "@/components/song-card"
import { SongRow } from "@/components/song-row"
import { EmptyLibrary } from "@/components/empty-library"
import { PlayerProvider } from "@/lib/player-context"
import { Skeleton } from "@/components/ui/skeleton"
import type { Song } from "@/lib/db"
import { TrendingUp, Clock, LayoutGrid, List } from "lucide-react"
import { useState } from "react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function HomeContent() {
  const searchParams = useSearchParams()
  const filter = searchParams.get("filter")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  let apiUrl = "/api/songs"
  if (filter === "audio" || filter === "video") {
    apiUrl = `/api/songs?type=${filter}`
  }

  const { data: songs, isLoading } = useSWR<Song[]>(apiUrl, fetcher)

  const sortedByPlays = songs ? [...songs].sort((a, b) => b.plays - a.plays).slice(0, 8) : []
  const recentSongs = songs ? [...songs].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()) : []

  if (isLoading) {
    return (
      <div className="p-6 space-y-8">
        <div>
          <Skeleton className="h-8 w-48 mb-4" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-square w-full rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!songs || songs.length === 0) {
    return <EmptyLibrary />
  }

  return (
    <div className="p-4 md:p-6 space-y-8 pb-40">
      {/* Trending section */}
      {filter !== "audio" && filter !== "video" && sortedByPlays.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground">Trending</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {sortedByPlays.map((song) => (
              <SongCard key={song.id} song={song} queue={sortedByPlays} />
            ))}
          </div>
        </section>
      )}

      {/* All / Filtered tracks */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground">
              {filter === "audio"
                ? "Music"
                : filter === "video"
                ? "Videos"
                : filter === "trending"
                ? "Trending Now"
                : "Recently Added"}
            </h2>
            <span className="text-sm text-muted-foreground ml-1">
              {recentSongs.length} {recentSongs.length === 1 ? "track" : "tracks"}
            </span>
          </div>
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

        {viewMode === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {recentSongs.map((song) => (
              <SongCard key={song.id} song={song} queue={recentSongs} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Header row */}
            <div className="flex items-center gap-4 px-4 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider border-b border-border mb-1">
              <div className="w-8 text-center">#</div>
              <div className="w-10" />
              <div className="flex-1">Title</div>
              <div className="hidden sm:block w-32">Album</div>
              <div className="hidden md:block w-20 text-right">Plays</div>
              <div className="w-12 text-right">Time</div>
            </div>
            {recentSongs.map((song, i) => (
              <SongRow key={song.id} song={song} index={i} queue={recentSongs} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default function HomePage() {
  return (
    <PlayerProvider>
      <div className="flex h-dvh bg-background overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={null}>
            <HomeContent />
          </Suspense>
        </main>
      </div>
      <PlayerBar />
      <MobileNav />
    </PlayerProvider>
  )
}
