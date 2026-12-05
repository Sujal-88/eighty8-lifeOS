import { pgTable, uuid, varchar, text, timestamp, date, time, integer, boolean, pgEnum, index, uniqueIndex, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const taskStatus = pgEnum("task_status", ["inbox", "active", "completed", "cancelled"]);
export const taskSource = pgEnum("task_source", ["web", "telegram", "manual"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const lifeDimensions = pgTable("life_dimensions", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 64 }).notNull(),
  description: text("description"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const userPreferences = pgTable("user_preferences", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  timezone: varchar("timezone", { length: 64 }).notNull().default("Asia/Kolkata"),
  wakeTime: time("wake_time").notNull().default("06:00"),
  sleepTime: time("sleep_time").notNull().default("23:00"),
  eveningReviewTime: time("evening_review_time").notNull().default("21:00"),
  calendarMode: varchar("calendar_mode", { length: 16 }).notNull().default("approve"),
  dailyEssentialLimit: integer("daily_essential_limit").notNull().default(3),
  dailyCapacityPercent: integer("daily_capacity_percent").notNull().default(80),
  defaultBufferMinutes: integer("default_buffer_minutes").notNull().default(15),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

export const goals = pgTable("goals", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description"),
  dimensionId: uuid("dimension_id").references(() => lifeDimensions.id),
  status: varchar("status", { length: 16 }).notNull().default("active"),
  targetDate: date("target_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, t => [index("goals_user_status_idx").on(t.userId, t.status)]);

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description").notNull().default(""),
  status: taskStatus("status").notNull().default("inbox"),
  source: taskSource("source").notNull().default("manual"),
  dimensionId: uuid("dimension_id").references(() => lifeDimensions.id),
  goalId: uuid("goal_id"),
  importance: integer("importance"),
  urgency: integer("urgency"),
  goalContribution: integer("goal_contribution"),
  delayRisk: integer("delay_risk"),
  estimatedMinutes: integer("estimated_minutes"),
  energyLevel: varchar("energy_level", { length: 12 }),
  deadline: date("deadline"),
  deadlineSource: varchar("deadline_source", { length: 24 }).notNull().default("not_provided"),
  isFixedTime: boolean("is_fixed_time").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true })
}, t => [
  index("tasks_user_status_created_idx").on(t.userId, t.status, t.createdAt),
  index("tasks_user_deadline_idx").on(t.userId, t.deadline),
  index("tasks_dimension_idx").on(t.dimensionId),
  check("tasks_importance_check", sql`${t.importance} IS NULL OR ${t.importance} BETWEEN 1 AND 5`),
  check("tasks_urgency_check", sql`${t.urgency} IS NULL OR ${t.urgency} BETWEEN 1 AND 5`),
  check("tasks_goal_contribution_check", sql`${t.goalContribution} IS NULL OR ${t.goalContribution} BETWEEN 1 AND 5`),
  check("tasks_delay_risk_check", sql`${t.delayRisk} IS NULL OR ${t.delayRisk} BETWEEN 1 AND 5`),
  check("tasks_estimated_minutes_check", sql`${t.estimatedMinutes} IS NULL OR ${t.estimatedMinutes} > 0`)
]);

export const taskDependencies = pgTable("task_dependencies", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  taskId: uuid("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  dependsOnTaskId: uuid("depends_on_task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, t => [
  uniqueIndex("task_dependency_unique_idx").on(t.taskId, t.dependsOnTaskId),
  index("task_dependencies_user_idx").on(t.userId),
  check("task_dependencies_not_self_check", sql`${t.taskId} <> ${t.dependsOnTaskId}`)
]);
