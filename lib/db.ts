import { neon } from '@neondatabase/serverless'

export function getDb() {
  return neon(process.env.DATABASE_URL!)
}

export type Song = {
  id: number
  title: string
  artist: string
  album: string
  genre: string
  duration: number
  file_url: string
  cover_url: string
  file_type: 'audio' | 'video'
  plays: number
  created_at: string
  updated_at: string
}
