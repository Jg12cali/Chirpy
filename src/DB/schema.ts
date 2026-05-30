import { pgTable, text, timestamp, varchar, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  email: varchar("email", { length: 256 }).unique().notNull(),
  hashed_password: varchar("hashed_password", {length: 255 }).default("unset")


});

export type NewUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;



export const chirps = pgTable("chirps", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
   body: text("body").notNull(),
   userId: uuid("userId").notNull().references(() => users.id, { onDelete: 'cascade' }),

});

export type NewChirp = typeof chirps.$inferInsert;
