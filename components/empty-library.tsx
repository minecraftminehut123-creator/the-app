"use client"

import { Music2, Upload } from "lucide-react"
import Link from "next/link"

export function EmptyLibrary() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-6">
        <Music2 className="w-10 h-10 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2 text-balance text-center">No tracks yet</h2>
      <p className="text-sm text-muted-foreground mb-6 text-center max-w-sm text-pretty">
        Upload your first song or video to get started. Your library is waiting to be filled with music.
      </p>
      <Link
        href="/upload"
        className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-full font-semibold text-sm hover:opacity-90 transition-opacity"
      >
        <Upload className="w-4 h-4" />
        Upload Track
      </Link>
    </div>
  )
}
