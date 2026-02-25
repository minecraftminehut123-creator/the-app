import { getDb } from '@/lib/db'
import { del } from '@vercel/blob'
import { NextResponse } from 'next/server'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const sql = getDb()
    const body = await request.json()
    const { title, artist, album, genre } = body

    if (!title || !artist) {
      return NextResponse.json({ error: 'Title and artist are required' }, { status: 400 })
    }

    const result = await sql`
      UPDATE songs 
      SET title = ${title}, artist = ${artist}, album = ${album || ''}, genre = ${genre || ''}, updated_at = NOW()
      WHERE id = ${parseInt(id)}
      RETURNING *
    `

    if (result.length === 0) {
      return NextResponse.json({ error: 'Song not found' }, { status: 404 })
    }

    return NextResponse.json(result[0])
  } catch (error) {
    console.error("Song update error:", error)
    return NextResponse.json({ error: 'Failed to update song' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const sql = getDb()

  const song = await sql`SELECT * FROM songs WHERE id = ${parseInt(id)}`
  if (song.length === 0) {
    return NextResponse.json({ error: 'Song not found' }, { status: 404 })
  }

  // Delete files from blob storage
  try {
    if (song[0].file_url) await del(song[0].file_url)
    if (song[0].cover_url) await del(song[0].cover_url)
  } catch {
    // Continue even if blob deletion fails
  }

  await sql`DELETE FROM songs WHERE id = ${parseInt(id)}`

  return NextResponse.json({ success: true })
}
