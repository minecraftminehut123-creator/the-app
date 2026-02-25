import { getDb } from '@/lib/db'
import { NextResponse } from 'next/server'

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const sql = getDb()

  const result = await sql`
    UPDATE songs SET plays = plays + 1, updated_at = NOW() 
    WHERE id = ${parseInt(id)} 
    RETURNING *
  `

  if (result.length === 0) {
    return NextResponse.json({ error: 'Song not found' }, { status: 404 })
  }

  return NextResponse.json(result[0])
}
