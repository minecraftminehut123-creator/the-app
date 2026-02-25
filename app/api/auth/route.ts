import { NextResponse } from 'next/server'

const UPLOAD_PASSWORD = '123'

export async function POST(request: Request) {
  const { password } = await request.json()

  if (password === UPLOAD_PASSWORD) {
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
}
