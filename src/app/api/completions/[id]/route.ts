import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/db'
import { completions } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'parent') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const { status, notes } = await req.json()

  if (status !== 'approved' && status !== 'rejected') {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const [updated] = await db
    .update(completions)
    .set({ status, notes, approvedBy: session.user.id, approvedAt: new Date() })
    .where(eq(completions.id, id))
    .returning()

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(updated)
}
