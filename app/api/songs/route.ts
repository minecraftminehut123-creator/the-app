import { getDb } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const sql = getDb()
  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search')
  const genre = searchParams.get('genre')
  const type = searchParams.get('type')

  let songs
  if (search) {
    songs = await sql`
      SELECT * FROM songs 
      WHERE LOWER(title) LIKE ${'%' + search.toLowerCase() + '%'} 
         OR LOWER(artist) LIKE ${'%' + search.toLowerCase() + '%'}
         OR LOWER(album) LIKE ${'%' + search.toLowerCase() + '%'}
      ORDER BY created_at DESC
    `
  } else if (genre && genre !== 'All') {
    songs = await sql`
      SELECT * FROM songs WHERE genre = ${genre} ORDER BY created_at DESC
    `
  } else if (type) {
    songs = await sql`
      SELECT * FROM songs WHERE file_type = ${type} ORDER BY created_at DESC
    `
  } else {
    songs = await sql`SELECT * FROM songs ORDER BY created_at DESC`
  }

  return NextResponse.json(songs)
}

export async function POST(request: Request) {
  try {
    const sql = getDb()
    const body = await request.json()
    const { title, artist, album, genre, duration, file_url, cover_url, file_type } = body

    if (!title || !artist || !file_url || !file_type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const result = await sql`
      INSERT INTO songs (title, artist, album, genre, duration, file_url, cover_url, file_type)
      VALUES (${title}, ${artist}, ${album || ''}, ${genre || ''}, ${duration || 0}, ${file_url}, ${cover_url || ''}, ${file_type})
      RETURNING *
    `
    return NextResponse.json(result[0], { status: 201 })
  } catch (error) {
    console.error("Songs POST error:", error)
    return NextResponse.json({ error: 'Failed to save song: ' + (error instanceof Error ? error.message : String(error)) }, { status: 500 })
  }
}
