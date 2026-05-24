import { NextResponse } from 'next/server'
import { db } from '@/db'
import { users } from '@/db/schema'
import bcrypt from 'bcryptjs'

// One-time setup endpoint to create the initial family accounts.
// Disable by setting SETUP_DISABLED=true in env after first use.
export async function POST(req: Request) {
  if (process.env.SETUP_DISABLED === 'true') {
    return NextResponse.json({ error: 'Setup already completed' }, { status: 403 })
  }

  const { parentName, parentEmail, parentPassword, childName, childEmail, childPassword } =
    await req.json()

  if (!parentEmail || !parentPassword || !childEmail || !childPassword) {
    return NextResponse.json({ error: 'All fields required' }, { status: 400 })
  }

  const [parentHash, childHash] = await Promise.all([
    bcrypt.hash(parentPassword, 12),
    bcrypt.hash(childPassword, 12),
  ])

  try {
    const created = await db
      .insert(users)
      .values([
        { name: parentName || 'Parent', email: parentEmail, passwordHash: parentHash, role: 'parent' },
        { name: childName || 'Child', email: childEmail, passwordHash: childHash, role: 'child' },
      ])
      .returning({ id: users.id, name: users.name, email: users.email, role: users.role })

    return NextResponse.json({ message: 'Accounts created', users: created }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
