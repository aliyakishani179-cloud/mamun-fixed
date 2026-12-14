import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { Admin } from '@/lib/models'
import { getAuthFromCookies } from '@/lib/auth'

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await getAuthFromCookies()
    if (!auth || auth.role !== 'superadmin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await connectDB()
    await Admin.findByIdAndDelete(params.id)
    return NextResponse.json({ success: true })
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }) }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await getAuthFromCookies()
    if (!auth || auth.role !== 'superadmin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    await connectDB()
    const body = await req.json()

    // Use dot-notation $set for nested objects so individual fields are
    // updated without overwriting the rest of the sub-document.
    const NESTED = ['permissions', 'pageAccess', 'allowedSitePages']
    const setFields: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(body)) {
      if (NESTED.includes(k) && v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [nk, nv] of Object.entries(v as Record<string, unknown>)) {
          setFields[`${k}.${nk}`] = nv
        }
      } else {
        setFields[k] = v
      }
    }

    const admin = await Admin.findByIdAndUpdate(
      params.id,
      { $set: setFields },
      { new: true }
    ).select('-password')
    if (!admin) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ success: true, admin })
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }) }
}
