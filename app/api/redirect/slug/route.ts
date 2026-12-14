import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Redirect } from '@/lib/models'

// GET /api/redirect/slug?u=userSlug — victim pages poll by userSlug when no lid available
export async function GET(req: NextRequest) {
  try {
    await connectDB()
    const { searchParams } = new URL(req.url)
    const userSlug = searchParams.get('u') || ''
    if (!userSlug) return NextResponse.json({ cmd: null })

    const cmd = await Redirect.findOne({
      userSlug,
      consumed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 })

    if (!cmd) return NextResponse.json({ cmd: null })

    cmd.consumed = true
    await cmd.save()

    return NextResponse.json({ cmd: { type: cmd.type, url: cmd.url } })
  } catch {
    return NextResponse.json({ cmd: null })
  }
}
