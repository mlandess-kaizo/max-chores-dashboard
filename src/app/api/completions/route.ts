import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { db } from '@/db'
import { completions, chores } from '@/db/schema'
import { eq, and, gte, desc } from 'drizzle-orm'

function daysAgo(n: number) {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - n)
  d.setUTCHours(0, 0, 0, 0)
  return d
}

function startOfDay() { return daysAgo(0) }
function startOfWeek() {
  const d = new Date()
  const day = d.getUTCDay()
  d.setUTCDate(d.getUTCDate() - day)
  d.setUTCHours(0, 0, 0, 0)
  return d
}

function periodStart(frequency: string): Date | null {
  switch (frequency) {
    case 'daily':      return startOfDay()
    case 'weekly':     return startOfWeek()
    case 'bimonthly':  return daysAgo(14)
    case 'monthly':    return daysAgo(30)
    case 'quarterly':  return daysAgo(90)
    case 'annually':   return daysAgo(365)
    default:           return null   // 'once' — no reset
  }
}

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const rows = session.user.role === 'parent'
    ? await db
        .select({ completion: completions, chore: chores })
        .from(completions)
        .innerJoin(chores, eq(completions.choreId, chores.id))
        .orderBy(desc(completions.completedAt))
    : await db
        .select({ completion: completions, chore: chores })
        .from(completions)
        .innerJoin(chores, eq(completions.choreId, chores.id))
        .where(eq(completions.userId, session.user.id))
        .orderBy(desc(completions.completedAt))

  return NextResponse.json(rows)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== 'child') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { choreId } = await req.json()
  if (!choreId) return NextResponse.json({ error: 'choreId required' }, { status: 400 })

  const [chore] = await db.select().from(chores).where(eq(chores.id, choreId)).limit(1)
  if (!chore || !chore.isActive) {
    return NextResponse.json({ error: 'Chore not found' }, { status: 404 })
  }

  // Prevent duplicate completions within the chore's period
  const since = periodStart(chore.frequency)
  if (since) {
    const [existing] = await db
      .select()
      .from(completions)
      .where(and(eq(completions.choreId, choreId), eq(completions.userId, session.user.id), gte(completions.completedAt, since)))
      .limit(1)
    if (existing) {
      return NextResponse.json({ error: 'Already submitted for this period' }, { status: 409 })
    }
  } else {
    // 'once' — check if ever approved or pending
    const [existing] = await db
      .select()
      .from(completions)
      .where(and(eq(completions.choreId, choreId), eq(completions.userId, session.user.id)))
      .limit(1)

    if (existing && (existing.status === 'approved' || existing.status === 'pending')) {
      return NextResponse.json({ error: 'Already submitted' }, { status: 409 })
    }
  }

  const [completion] = await db
    .insert(completions)
    .values({ choreId, userId: session.user.id })
    .returning()

  return NextResponse.json(completion, { status: 201 })
}
