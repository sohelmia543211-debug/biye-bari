import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const biodatas = pgTable('biodatas', {
  id: serial('id').primaryKey(),
  gender: text('gender').notNull(),
  name: text('name').notNull(),
  age: integer('age').notNull(),
  religion: text('religion').notNull(),
  marital: text('marital').notNull().default('unmarried'),
  district: text('district').notNull(),
  height: text('height').notNull().default(''),
  complexion: text('complexion').notNull().default(''),
  education: text('education').notNull().default(''),
  profession: text('profession').notNull().default(''),
  income: text('income').notNull().default(''),
  father: text('father').notNull().default(''),
  mother: text('mother').notNull().default(''),
  siblings: text('siblings').notNull().default(''),
  about: text('about').notNull().default(''),
  expectation: text('expectation').notNull().default(''),
  contactPhone: text('contact_phone').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
