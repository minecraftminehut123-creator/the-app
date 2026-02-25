"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { upload } from "@vercel/blob/client"
import {
  Upload as UploadIcon,
  Music2,
  Video,
  X,
  Lock,
  ImagePlus,
  Loader2,
  ListMusic,
} from "lucide-react"
import { AppSidebar } from "@/components/app-sidebar"
import { MobileNav } from "@/components/mobile-nav"
import { PlayerProvider } from "@/lib/player-context"
import { PlayerBar } from "@/components/player-bar"
import { ManageSongs } from "@/components/manage-songs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const GENRES = [
  "Pop",
  "Rock",
  "Hip-Hop",
  "R&B",
  "Electronic",
  "Jazz",
  "Classical",
  "Country",
  "Latin",
  "Other",
]

type UploadStep = "auth" | "form"
type Tab = "upload" | "manage"

function UploadContent() {
  const router = useRouter()
  const [step, setStep] = useState<UploadStep>("auth")
  const [password, setPassword] = useState("")
  const [authLoading, setAuthLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>("upload")

  // Form state
  const [title, setTitle] = useState("")
  const [artist, setArtist] = useState("")
  const [album, setAlbum] = useState("")
  const [genre, setGenre] = useState("")
  const [songFile, setSongFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState("")

  const songInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    setAuthLoading(true)
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        setStep("form")
        toast.success("Access granted")
      } else {
        toast.error("Incorrect password")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setAuthLoading(false)
    }
  }

  function handleSongFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const validTypes = [
      "audio/mpeg",
      "audio/mp3",
      "audio/wav",
      "audio/ogg",
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ]
    if (!validTypes.includes(file.type)) {
      toast.error("Please upload an MP3, WAV, OGG, MP4, or WebM file")
      return
    }
    setSongFile(file)

    // Try to extract duration
    const url = URL.createObjectURL(file)
    if (file.type.startsWith("audio")) {
      const audio = new Audio(url)
      audio.addEventListener("loadedmetadata", () => {
        // duration is auto-set from the media
      })
    }
  }

  function handleCoverFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!songFile || !title || !artist) {
      toast.error("Please fill in the title, artist, and select a file")
      return
    }

    setIsUploading(true)
    try {
      // 1. Upload song file via client-side upload (no body size limit)
      setUploadProgress("Uploading track...")
      const songBlob = await upload(
        `songs/${Date.now()}-${songFile.name}`,
        songFile,
        { access: "public", handleUploadUrl: "/api/upload" },
      )

      // 2. Upload cover if provided
      let coverUrl = ""
      if (coverFile) {
        setUploadProgress("Uploading cover art...")
        const coverBlob = await upload(
          `covers/${Date.now()}-${coverFile.name}`,
          coverFile,
          { access: "public", handleUploadUrl: "/api/upload" },
        )
        coverUrl = coverBlob.url
      }

      // 3. Get duration from the file
      setUploadProgress("Processing...")
      let duration = 0
      try {
        const url = URL.createObjectURL(songFile)
        duration = await new Promise<number>((resolve) => {
          if (songFile.type.startsWith("audio")) {
            const audio = new Audio(url)
            audio.addEventListener("loadedmetadata", () => resolve(Math.round(audio.duration)))
            audio.addEventListener("error", () => resolve(0))
          } else {
            const video = document.createElement("video")
            video.src = url
            video.addEventListener("loadedmetadata", () => resolve(Math.round(video.duration)))
            video.addEventListener("error", () => resolve(0))
          }
        })
      } catch {
        duration = 0
      }

      // 4. Save to database
      setUploadProgress("Saving...")
      const fileType = songFile.type.startsWith("video") ? "video" : "audio"
      const dbRes = await fetch("/api/songs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          artist,
          album,
          genre,
          duration,
          file_url: songBlob.url,
          cover_url: coverUrl,
          file_type: fileType,
        }),
      })

      const dbData = await dbRes.json()
      if (!dbRes.ok) throw new Error(dbData.error || "Failed to save song")

      toast.success("Track uploaded successfully!")
      router.push("/")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      toast.error(`Upload failed: ${message}`)
    } finally {
      setIsUploading(false)
      setUploadProgress("")
    }
  }

  // Password gate
  if (step === "auth") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-muted-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground mb-1">Upload Access</h1>
            <p className="text-sm text-muted-foreground text-center">
              Enter the password to upload tracks
            </p>
          </div>
          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="bg-secondary border-border text-foreground h-12 text-center tracking-widest"
              autoFocus
            />
            <button
              type="submit"
              disabled={authLoading || !password}
              className="w-full h-12 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Continue"
              )}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Upload form / Manage
  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 pb-40">
      {/* Tab Navigation */}
      <div className="flex items-center gap-1 mb-6 bg-secondary/60 rounded-xl p-1">
        <button
          onClick={() => setActiveTab("upload")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            activeTab === "upload"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <UploadIcon className="w-4 h-4" />
          Upload
        </button>
        <button
          onClick={() => setActiveTab("manage")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            activeTab === "manage"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ListMusic className="w-4 h-4" />
          Manage
        </button>
      </div>

      {activeTab === "manage" ? (
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Manage Tracks</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Edit details or remove existing tracks
          </p>
          <ManageSongs />
        </div>
      ) : (
      <div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Upload Track</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Share your music or videos with the world
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* File upload area */}
        <div>
          <Label className="text-sm font-medium text-foreground mb-2 block">
            Track File <span className="text-destructive">*</span>
          </Label>
          <input
            ref={songInputRef}
            type="file"
            accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,video/mp4,video/webm"
            onChange={handleSongFile}
            className="hidden"
          />
          {songFile ? (
            <div className="flex items-center gap-3 p-4 bg-secondary rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                {songFile.type.startsWith("video") ? (
                  <Video className="w-5 h-5 text-primary" />
                ) : (
                  <Music2 className="w-5 h-5 text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{songFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(songFile.size / (1024 * 1024)).toFixed(1)} MB
                  {" - "}
                  {songFile.type.startsWith("video") ? "Video" : "Audio"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSongFile(null)
                  if (songInputRef.current) songInputRef.current.value = ""
                }}
                className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => songInputRef.current?.click()}
              className="w-full p-8 border-2 border-dashed border-border rounded-xl flex flex-col items-center gap-3 hover:border-primary/50 hover:bg-secondary/30 transition-all cursor-pointer"
            >
              <UploadIcon className="w-8 h-8 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  Click to upload a track
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  MP3, WAV, OGG, MP4, or WebM
                </p>
              </div>
            </button>
          )}
        </div>

        {/* Cover art */}
        <div>
          <Label className="text-sm font-medium text-foreground mb-2 block">
            Cover Art
          </Label>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverFile}
            className="hidden"
          />
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="w-32 h-32 rounded-xl bg-secondary border-2 border-dashed border-border flex flex-col items-center justify-center gap-1.5 hover:border-primary/50 transition-colors overflow-hidden shrink-0 cursor-pointer"
            >
              {coverPreview ? (
                <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover" />
              ) : (
                <>
                  <ImagePlus className="w-6 h-6 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Add cover</span>
                </>
              )}
            </button>
            {coverPreview && (
              <button
                type="button"
                onClick={() => {
                  setCoverFile(null)
                  setCoverPreview(null)
                  if (coverInputRef.current) coverInputRef.current.value = ""
                }}
                className="text-xs text-muted-foreground hover:text-foreground mt-1 cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {/* Title & Artist */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title" className="text-sm font-medium text-foreground">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Track title"
              className="bg-secondary border-border text-foreground"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="artist" className="text-sm font-medium text-foreground">
              Artist <span className="text-destructive">*</span>
            </Label>
            <Input
              id="artist"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Artist name"
              className="bg-secondary border-border text-foreground"
              required
            />
          </div>
        </div>

        {/* Album & Genre */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="album" className="text-sm font-medium text-foreground">
              Album
            </Label>
            <Input
              id="album"
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
              placeholder="Album name (optional)"
              className="bg-secondary border-border text-foreground"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium text-foreground">Genre</Label>
            <Select value={genre} onValueChange={setGenre}>
              <SelectTrigger className="bg-secondary border-border text-foreground">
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

        {/* Submit */}
        <button
          type="submit"
          disabled={isUploading || !songFile || !title || !artist}
          className="w-full h-12 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 mt-2 cursor-pointer flex items-center justify-center gap-2"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {uploadProgress}
            </>
          ) : (
            <>
              <UploadIcon className="w-4 h-4" />
              Upload Track
            </>
          )}
        </button>
      </form>
      </div>
      )}
    </div>
  )
}

export default function UploadPage() {
  return (
    <PlayerProvider>
      <div className="flex h-dvh bg-background overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          <UploadContent />
        </main>
      </div>
      <PlayerBar />
      <MobileNav />
    </PlayerProvider>
  )
}
