import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { SuperAdmin } from '@/lib/models'
import { hashPassword } from '@/lib/auth'

// One-time fix endpoint to reset superadmin password with proper bcrypt hash
// POST /api/fix-superadmin  with body: { setupKey: "Mamun@Setup2024" }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { setupKey } = body

    if (setupKey !== process.env.SETUP_KEY) {
      return NextResponse.json({ error: 'Invalid setup key' }, { status: 403 })
    }

    await connectDB()

    const saEmail = 'superadmin@mamun.com'
    const saPass  = 'Mamun@2024!'
    const saName  = 'Super Admin'

    const existing = await SuperAdmin.findOne({ email: saEmail })

    if (existing) {
      const hashed = await hashPassword(saPass)
      await SuperAdmin.updateOne(
        { email: saEmail },
        { $set: { password: hashed, plainPassword: saPass, name: saName } }
      )
      return NextResponse.json({
        success: true,
        message: '✅ SuperAdmin password has been reset with proper bcrypt hash!',
        credentials: { email: saEmail, password: saPass, role: 'superadmin' },
        next: 'Go to /login and sign in with these credentials.'
      })
    } else {
      const hashed = await hashPassword(saPass)
      await SuperAdmin.create({
        name: saName,
        email: saEmail,
        password: hashed,
        plainPassword: saPass,
        role: 'superadmin',
      })
      return NextResponse.json({
        success: true,
        message: '✅ SuperAdmin created fresh with proper bcrypt hash!',
        credentials: { email: saEmail, password: saPass, role: 'superadmin' },
        next: 'Go to /login and sign in with these credentials.'
      })
    }
  } catch (e: any) {
    console.error('fix-superadmin error:', e)
    return NextResponse.json({ error: 'Failed: ' + e.message }, { status: 500 })
  }
}
