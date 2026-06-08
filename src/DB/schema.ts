import { sql } from "drizzle-orm";
import {
  check,
  pgTable,
  text,
  timestamp,
  varchar,
  uuid,
  boolean,
} from "drizzle-orm/pg-core";

export const MIN_EMAIL_LENGTH = 5;
export const MIN_PASSWORD_LENGTH = 8;

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    email: varchar("email", { length: 256 }).unique().notNull(),
    hashed_password: varchar("hashed_password", { length: 255 })
      .default("unset")
      .notNull(),
    is_chirpy_red: boolean("is_chirpy_red").default(false),
  },
  (table) => [
    check(
      "users_email_min_length",
      sql`length(${table.email}) >= ${sql.raw(String(MIN_EMAIL_LENGTH))}`,
    ),
  ],
);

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
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
});

export type NewChirp = typeof chirps.$inferInsert;
export type Chirp = typeof chirps.$inferSelect;

export const refresh_tokens = pgTable("refresh_tokens", {
  token: text("token").primaryKey(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires_at: timestamp("expires_at")
    .default(sql`now() + interval '60 days'`)
    .notNull(),
  revoked_at: timestamp("revoked_at").default(sql`null`),
});

export type Newtokenrow = typeof refresh_tokens.$inferInsert;
export type RefreshToken = typeof refresh_tokens.$inferSelect;
