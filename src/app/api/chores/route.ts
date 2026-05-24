import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/db'
import { chores } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const list = await db.select().from(chores).where(eq(chores.isActive, true))
  return NextResponse.json(list)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'parent') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { title, description, points, frequency } = body

  if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 })

  const [chore] = await db
    .insert(chores)
    .values({ title, description, points: points ?? 1, frequency: frequency ?? 'once', createdBy: session.user.id })
    .returning()

  return NextResponse.json(chore, { status: 201 })
}
