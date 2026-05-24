import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/db'
import { chores } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'parent') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const body = await req.json()
  const { title, description, points, frequency } = body

  const [updated] = await db
    .update(chores)
    .set({ title, description, points, frequency })
    .where(eq(chores.id, id))
    .returning()

  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(updated)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'parent') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params

  await db.update(chores).set({ isActive: false }).where(eq(chores.id, id))
  return NextResponse.json({ success: true })
}
