import { index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const devicePushTokens = mysqlTable("device_push_tokens", {
  id: int("id").autoincrement().primaryKey(),
  expoPushToken: varchar("expoPushToken", { length: 255 }).notNull(),
  platform: varchar("platform", { length: 20 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  tokenUnique: uniqueIndex("device_push_tokens_token_unique").on(table.expoPushToken),
}));

export type DevicePushToken = typeof devicePushTokens.$inferSelect;
export type InsertDevicePushToken = typeof devicePushTokens.$inferInsert;

export const appContentSettings = mysqlTable("app_content_settings", {
  key: varchar("key", { length: 64 }).primaryKey(),
  content: text("content").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type AppContentSettings = typeof appContentSettings.$inferSelect;

export const socialComments = mysqlTable("social_comments", {
  id: varchar("id", { length: 64 }).primaryKey(),
  platform: mysqlEnum("platform", ["youtube", "facebook"]).notNull(),
  targetId: varchar("targetId", { length: 255 }).notNull(),
  userId: int("userId").notNull(),
  userName: varchar("userName", { length: 320 }).notNull(),
  userEmail: varchar("userEmail", { length: 320 }),
  parentId: varchar("parentId", { length: 64 }),
  body: text("body").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  targetIndex: index("social_comments_target_created_idx").on(table.targetId, table.createdAt),
}));

export type SocialComment = typeof socialComments.$inferSelect;
export type InsertSocialComment = typeof socialComments.$inferInsert;

export const socialLikes = mysqlTable("social_likes", {
  id: int("id").autoincrement().primaryKey(),
  platform: mysqlEnum("platform", ["youtube", "facebook"]).notNull(),
  targetId: varchar("targetId", { length: 255 }).notNull(),
  userId: int("userId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userTargetUnique: uniqueIndex("social_likes_user_target_unique").on(table.platform, table.targetId, table.userId),
}));

export type SocialLike = typeof socialLikes.$inferSelect;
export type InsertSocialLike = typeof socialLikes.$inferInsert;

export const albumViews = mysqlTable("album_views", {
  id: int("id").autoincrement().primaryKey(),
  albumId: varchar("albumId", { length: 128 }).notNull(),
  viewedAt: timestamp("viewedAt").defaultNow().notNull(),
}, (table) => ({
  albumIndex: index("album_views_album_idx").on(table.albumId, table.viewedAt),
}));

export type AlbumView = typeof albumViews.$inferSelect;
