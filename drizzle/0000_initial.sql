CREATE TYPE "public"."task_status" AS ENUM('inbox', 'active', 'completed', 'cancelled');
CREATE TYPE "public"."task_source" AS ENUM('web', 'telegram', 'manual');

CREATE TABLE "users" (
  "id" uuid PRIMARY KEY NOT NULL,
  "email" varchar(254) NOT NULL UNIQUE,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "life_dimensions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" varchar(32) NOT NULL UNIQUE,
  "name" varchar(64) NOT NULL,
  "description" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "user_preferences" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
  "timezone" varchar(64) DEFAULT 'Asia/Kolkata' NOT NULL,
  "wake_time" time DEFAULT '06:00' NOT NULL,
  "sleep_time" time DEFAULT '23:00' NOT NULL,
  "evening_review_time" time DEFAULT '21:00' NOT NULL,
  "calendar_mode" varchar(16) DEFAULT 'approve' NOT NULL,
  "daily_essential_limit" integer DEFAULT 3 NOT NULL,
  "daily_capacity_percent" integer DEFAULT 80 NOT NULL,
  "default_buffer_minutes" integer DEFAULT 15 NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "goals" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" varchar(240) NOT NULL,
  "description" text,
  "dimension_id" uuid REFERENCES "life_dimensions"("id"),
  "status" varchar(16) DEFAULT 'active' NOT NULL,
  "target_date" date,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "goals_user_status_idx" ON "goals" USING btree ("user_id","status");
CREATE TABLE "tasks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "title" varchar(240) NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "status" "task_status" DEFAULT 'inbox' NOT NULL,
  "source" "task_source" DEFAULT 'manual' NOT NULL,
  "dimension_id" uuid REFERENCES "life_dimensions"("id"),
  "goal_id" uuid,
  "importance" integer,
  "urgency" integer,
  "goal_contribution" integer,
  "delay_risk" integer,
  "estimated_minutes" integer,
  "energy_level" varchar(12),
  "deadline" date,
  "deadline_source" varchar(24) DEFAULT 'not_provided' NOT NULL,
  "is_fixed_time" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "deleted_at" timestamp with time zone,
  CONSTRAINT "tasks_importance_check" CHECK ("importance" IS NULL OR "importance" BETWEEN 1 AND 5),
  CONSTRAINT "tasks_urgency_check" CHECK ("urgency" IS NULL OR "urgency" BETWEEN 1 AND 5),
  CONSTRAINT "tasks_goal_contribution_check" CHECK ("goal_contribution" IS NULL OR "goal_contribution" BETWEEN 1 AND 5),
  CONSTRAINT "tasks_delay_risk_check" CHECK ("delay_risk" IS NULL OR "delay_risk" BETWEEN 1 AND 5),
  CONSTRAINT "tasks_estimated_minutes_check" CHECK ("estimated_minutes" IS NULL OR "estimated_minutes" > 0)
);
CREATE INDEX "tasks_user_status_created_idx" ON "tasks" USING btree ("user_id","status","created_at");
CREATE INDEX "tasks_user_deadline_idx" ON "tasks" USING btree ("user_id","deadline");
CREATE INDEX "tasks_dimension_idx" ON "tasks" USING btree ("dimension_id");
CREATE TABLE "task_dependencies" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "task_id" uuid NOT NULL REFERENCES "tasks"("id") ON DELETE CASCADE,
  "depends_on_task_id" uuid NOT NULL REFERENCES "tasks"("id") ON DELETE CASCADE,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "task_dependencies_not_self_check" CHECK ("task_id" <> "depends_on_task_id")
);
CREATE UNIQUE INDEX "task_dependency_unique_idx" ON "task_dependencies" USING btree ("task_id","depends_on_task_id");
CREATE INDEX "task_dependencies_user_idx" ON "task_dependencies" USING btree ("user_id");
