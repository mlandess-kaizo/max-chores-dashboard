import { config } from 'dotenv'
import { neon } from '@neondatabase/serverless'

config({ path: '.env.local' })

const sql = neon(process.env.DATABASE_URL)

console.log('Dropping existing tables and enum types...')
await sql`DROP TABLE IF EXISTS completions CASCADE`
await sql`DROP TABLE IF EXISTS chores CASCADE`
await sql`DROP TABLE IF EXISTS users CASCADE`
await sql`DROP TYPE IF EXISTS role CASCADE`
await sql`DROP TYPE IF EXISTS frequency CASCADE`
await sql`DROP TYPE IF EXISTS user_role CASCADE`
await sql`DROP TYPE IF EXISTS chore_frequency CASCADE`
await sql`DROP TYPE IF EXISTS completion_status CASCADE`
console.log('Done — run npm run db:push to recreate.')
