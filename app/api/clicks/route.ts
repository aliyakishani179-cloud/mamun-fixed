import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Click, User } from '@/lib/models'
import { getAuthFromCookies } from '@/lib/auth'

const RESET_INTERVAL_MS = 24 * 60 * 60 * 1000 // 24 hours

export async function GET() {
  try {
    const auth = await getAuthFromCookies()
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await connectDB()
    const user = await User.findById(auth.userId)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    // ── Auto-reset every 24 hours ──────────────────────────
    const now = new Date()
    const lastReset: Date | null = (user as any).clicksLastResetAt || null
    if (!lastReset || now.getTime() - lastReset.getTime() >= RESET_INTERVAL_MS) {
      await Click.deleteMany({ userSlug: user.slug })
      ;(user as any).clicksLastResetAt = now
      await user.save()
      return NextResponse.json({ clicks: [], autoReset: true })
    }
    // ──────────────────────────────────────────────────────

    const clicks = await Click.find({ userSlug: user.slug || '' }).sort({ createdAt: -1 })

    // Group by siteName+landingUrl, but keep all individual click details
    const grouped: Record<string, {
      siteName: string; landingUrl: string
      total: number; mobile: number; desktop: number; tablet: number
      details: { device: string; deviceModel: string; country: string; state: string; city: string; ip: string; userAgent: string; createdAt: string }[]
    }> = {}

    for (const c of clicks) {
      const key = `${c.siteName}||${c.landingUrl}`
      if (!grouped[key]) {
        grouped[key] = { siteName: c.siteName, landingUrl: c.landingUrl, total: 0, mobile: 0, desktop: 0, tablet: 0, details: [] }
      }
      grouped[key].total++
      if (c.device === 'Mobile') grouped[key].mobile++
      else if (c.device === 'Tablet') grouped[key].tablet++
      else grouped[key].desktop++
      grouped[key].details.push({
        device: c.device || 'Desktop',
        deviceModel: c.deviceModel || 'Unknown',
        country: c.country || 'Unknown',
        state: (c as any).state || 'Unknown',
        city: c.city || 'Unknown',
        ip: c.ip || '',
        userAgent: c.userAgent || '',
        createdAt: c.createdAt?.toISOString?.() || '',
      })
    }

    return NextResponse.json({ clicks: Object.values(grouped) })
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }) }
}

export async function DELETE() {
  try {
    const auth = await getAuthFromCookies()
    if (!auth) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await connectDB()
    const user = await User.findById(auth.userId)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    await Click.deleteMany({ userSlug: user.slug })
    // Update last reset timestamp on manual reset too
    ;(user as any).clicksLastResetAt = new Date()
    await user.save()
    return NextResponse.json({ success: true })
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }) }
}
