import { pgTable, text, integer, timestamp, boolean } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').$type<'parent' | 'child'>().notNull().default('child'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const chores = pgTable('chores', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text('title').notNull(),
  description: text('description'),
  points: integer('points').notNull().default(1),
  frequency: text('frequency').$type<'once' | 'daily' | 'weekly' | 'bimonthly' | 'monthly' | 'quarterly' | 'annually'>().notNull().default('once'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  createdBy: text('created_by').references(() => users.id),
})

export const completions = pgTable('completions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  choreId: text('chore_id').notNull().references(() => chores.id),
  userId: text('user_id').notNull().references(() => users.id),
  completedAt: timestamp('completed_at').notNull().defaultNow(),
  status: text('status').$type<'pending' | 'approved' | 'rejected'>().notNull().default('pending'),
  approvedBy: text('approved_by').references(() => users.id),
  approvedAt: timestamp('approved_at'),
  notes: text('notes'),
})

export type User = typeof users.$inferSelect
export type Chore = typeof chores.$inferSelect
export type Completion = typeof completions.$inferSelect
