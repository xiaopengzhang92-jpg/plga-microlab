import { sqliteTable,text,integer,uniqueIndex } from 'drizzle-orm/sqlite-core'
export const records=sqliteTable('records',{id:text('id').primaryKey(),owner:text('owner').notNull(),name:text('name').notNull(),data:text('data').notNull(),rev:integer('rev').notNull()},t=>[uniqueIndex('private_record').on(t.owner,t.name)])
