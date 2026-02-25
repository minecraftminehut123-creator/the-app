"use client"

import { useState } from "react"
import useSWR from "swr"
import { toast } from "sonner"
import {
  Music2,
  Video,
  Pencil,
  Trash2,
  X,
  Check,
  Loader2,
  Search,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatDuration, timeAgo } from "@/lib/format"

const GENRES = [
  "Pop", "Rock", "Hip-Hop", "R&B", "Electronic",
  "Jazz", "Classical", "Country", "Latin", "Other",
]

interface Song {
  id: number
  title: string
  artist: string
  album: string
  genre: string
  duration: number
  file_url: string
  cover_url: string
  file_type: string
  plays: number
  created_at: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function ManageSongs() {
  const { data: songs, mutate, isLoading } = useSWR<Song[]>("/api/songs", fetcher)
  const [searchQuery, setSearchQuery] = useState("")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState({ title: "", artist: "", album: "", genre: "" })
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null)

  const filtered = songs?.filter((s) => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.album.toLowerCase().includes(q)
    )
  })

  function startEdit(song: Song) {
    setEditingId(song.id)
    setEditForm({
      title: song.title,
      artist: song.artist,
      album: song.album,
      genre: song.genre,
    })
    setConfirmDeleteId(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditForm({ title: "", artist: "", album: "", genre: "" })
  }

  async function saveEdit(id: number) {
    if (!editForm.title || !editForm.artist) {
      toast.error("Title and artist are required")
      return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/songs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed to update")
      }
      toast.success("Song updated")
      setEditingId(null)
      mutate()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed")
    } finally {
      setSaving(false)
    }
  }

  async function deleteSong(id: number) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/songs/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Delete failed")
      toast.success("Song deleted")
      setConfirmDeleteId(null)
      mutate()
    } catch {
      toast.error("Failed to delete song")
    } finally {
      setDeletingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search your tracks..."
          className="bg-secondary border-border text-foreground pl-10"
        />
      </div>

      {/* Song count */}
      <p className="text-xs text-muted-foreground">
        {filtered?.length ?? 0} track{filtered?.length !== 1 ? "s" : ""}
      </p>

      {/* Song list */}
      {!filtered || filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Music2 className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            {searchQuery ? "No tracks match your search" : "No tracks uploaded yet"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((song) => (
            <div
              key={song.id}
              className="rounded-xl bg-secondary/60 border border-border overflow-hidden"
            >
              {/* Song info row */}
              <div className="flex items-center gap-3 p-3">
                {/* Cover / icon */}
                <div className="w-12 h-12 rounded-lg bg-card shrink-0 overflow-hidden flex items-center justify-center">
                  {song.cover_url ? (
                    <img
                      src={song.cover_url}
                      alt={song.title}
                      className="w-full h-full object-cover"
                    />
                  ) : song.file_type === "video" ? (
                    <Video className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Music2 className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {song.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {song.artist}
                    {song.album ? ` - ${song.album}` : ""}
                  </p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-muted-foreground">
                      {formatDuration(song.duration)}
                    </span>
                    {song.genre && (
                      <span className="text-xs text-muted-foreground">
                        {song.genre}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {timeAgo(song.created_at)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {editingId === song.id ? (
                    <>
                      <button
                        onClick={() => saveEdit(song.id)}
                        disabled={saving}
                        className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors cursor-pointer disabled:opacity-50"
                        title="Save"
                      >
                        {saving ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="p-2 rounded-lg text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(song)}
                        className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {confirmDeleteId === song.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => deleteSong(song.id)}
                            disabled={deletingId === song.id}
                            className="px-2 py-1 text-xs font-medium rounded-md bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                          >
                            {deletingId === song.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              "Delete"
                            )}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 text-xs font-medium rounded-md bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setConfirmDeleteId(song.id)
                            setEditingId(null)
                          }}
                          className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Edit form (expanded) */}
              {editingId === song.id && (
                <div className="px-3 pb-3 pt-1 border-t border-border">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">Title</Label>
                      <Input
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, title: e.target.value }))
                        }
                        className="bg-card border-border text-foreground h-9 text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">Artist</Label>
                      <Input
                        value={editForm.artist}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, artist: e.target.value }))
                        }
                        className="bg-card border-border text-foreground h-9 text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">Album</Label>
                      <Input
                        value={editForm.album}
                        onChange={(e) =>
                          setEditForm((f) => ({ ...f, album: e.target.value }))
                        }
                        placeholder="Optional"
                        className="bg-card border-border text-foreground h-9 text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label className="text-xs text-muted-foreground">Genre</Label>
                      <Select
                        value={editForm.genre}
                        onValueChange={(v) =>
                          setEditForm((f) => ({ ...f, genre: v }))
                        }
                      >
                        <SelectTrigger className="bg-card border-border text-foreground h-9 text-sm">
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {GENRES.map((g) => (
                            <SelectItem key={g} value={g}>
                              {g}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
