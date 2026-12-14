import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { User } from '@/lib/models'
import { getAuthFromCookies } from '@/lib/auth'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await getAuthFromCookies()
    if (!auth || (auth.role !== 'admin' && auth.role !== 'superadmin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    await connectDB()
    const body = await req.json()

    // Use dot-notation $set for nested objects so individual permission
    // fields are updated without overwriting the whole sub-document.
    const setFields: Record<string, unknown> = {}
    if (body.permissions && typeof body.permissions === 'object') {
      for (const [k, v] of Object.entries(body.permissions as Record<string, unknown>)) {
        setFields[`permissions.${k}`] = v
      }
    }
    if (body.urlGeneratorAccess !== undefined) setFields.urlGeneratorAccess = body.urlGeneratorAccess
    if (body.urlGeneratorPageEnabled !== undefined) setFields.urlGeneratorPageEnabled = body.urlGeneratorPageEnabled
    if (body.name) setFields.name = body.name

    const user = await User.findByIdAndUpdate(
      params.id,
      { $set: setFields },
      { new: true }
    ).select('-password')
    if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ success: true, user })
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }) }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await getAuthFromCookies()
    if (!auth || (auth.role !== 'admin' && auth.role !== 'superadmin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    await connectDB()

    if (auth.role === 'superadmin') {
      await User.findByIdAndUpdate(params.id, { deletedBySuperAdmin: true })
      return NextResponse.json({ success: true })
    }

    const user = await User.findOne({ _id: params.id, adminId: auth.userId })
    if (!user) return NextResponse.json({ error: 'Not found or forbidden' }, { status: 404 })
    await User.findByIdAndUpdate(params.id, { deletedByAdmin: true })
    return NextResponse.json({ success: true })
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }) }
}
