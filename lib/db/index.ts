
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

// pg warns that sslmode=require is an alias for verify-full; state it explicitly.
const connectionString = process.env.DATABASE_URL?.replace(
  /sslmode=(prefer|require|verify-ca)/,
  'sslmode=verify-full',
)

export const pool = new Pool({ connectionString })
export const db = drizzle(pool, { schema })
