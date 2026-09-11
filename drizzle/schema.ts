import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey(),
    displayName: text("display_name"),
    unit: text("unit").notNull().default("kg"),
    heightCm: numeric("height_cm", { mode: "number" }),
    bodyWeight: numeric("body_weight", { mode: "number" }),
    goal: text("goal"),
    experience: text("experience"),
    equipment: text("equipment").array().notNull().default(sql`'{}'::text[]`),
    profileCompletedAt: timestamp("profile_completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("profiles_unit_check", sql`${table.unit} in ('kg', 'lb')`),
    check(
      "profiles_height_cm_check",
      sql`${table.heightCm} is null or (${table.heightCm} >= 80 and ${table.heightCm} <= 250)`,
    ),
    check(
      "profiles_body_weight_check",
      sql`${table.bodyWeight} is null or ${table.bodyWeight} > 0`,
    ),
    check(
      "profiles_goal_check",
      sql`${table.goal} is null or ${table.goal} in ('strength', 'hypertrophy', 'fat_loss', 'general')`,
    ),
    check(
      "profiles_experience_check",
      sql`${table.experience} is null or ${table.experience} in ('beginner', 'intermediate', 'advanced')`,
    ),
  ],
);

export const workouts = pgTable(
  "workouts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    notes: text("notes"),
    performedAt: timestamp("performed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("workouts_user_performed_idx").on(table.userId, table.performedAt),
  ],
);

export const exercises = pgTable(
  "exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workoutId: uuid("workout_id")
      .notNull()
      .references(() => workouts.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("exercises_workout_idx").on(table.workoutId, table.sortOrder)],
);

export const sets = pgTable(
  "sets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    exerciseId: uuid("exercise_id")
      .notNull()
      .references(() => exercises.id, { onDelete: "cascade" }),
    setNumber: integer("set_number").notNull(),
    reps: integer("reps"),
    weight: numeric("weight", { mode: "number" }),
    rpe: numeric("rpe", { mode: "number" }),
    completed: boolean("completed").notNull().default(true),
  },
  (table) => [index("sets_exercise_idx").on(table.exerciseId, table.setNumber)],
);

export const routineDays = pgTable(
  "routine_days",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    weekday: smallint("weekday").notNull(),
    kind: text("kind").notNull().default("workout"),
    title: text("title").notNull(),
    templateName: text("template_name"),
  },
  (table) => [
    unique("routine_days_user_id_weekday_key").on(table.userId, table.weekday),
    index("routine_days_user_idx").on(table.userId),
    check("routine_days_weekday_check", sql`${table.weekday} between 0 and 6`),
    check("routine_days_kind_check", sql`${table.kind} in ('workout', 'rest')`),
  ],
);

export const dayCompletions = pgTable(
  "day_completions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    title: text("title").notNull(),
  },
  (table) => [
    unique("day_completions_user_id_day_key").on(table.userId, table.day),
    index("day_completions_user_day_idx").on(table.userId, table.day),
  ],
);

export const routineExercises = pgTable(
  "routine_exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    routineDayId: uuid("routine_day_id")
      .notNull()
      .references(() => routineDays.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    setCount: smallint("set_count").notNull().default(3),
    defaultReps: integer("default_reps"),
  },
  (table) => [
    index("routine_exercises_day_idx").on(table.routineDayId, table.sortOrder),
    index("routine_exercises_user_idx").on(table.userId),
    check("routine_exercises_set_count_check", sql`${table.setCount} between 1 and 20`),
  ],
);

export const bodyweightEntries = pgTable(
  "bodyweight_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    weight: numeric("weight", { mode: "number" }).notNull(),
    unit: text("unit").notNull().default("kg"),
  },
  (table) => [
    unique("bodyweight_entries_user_id_day_key").on(table.userId, table.day),
    index("bodyweight_entries_user_day_idx").on(table.userId, table.day),
    check("bodyweight_entries_unit_check", sql`${table.unit} in ('kg', 'lb')`),
  ],
);

export const profilesRelations = relations(profiles, ({ many }) => ({
  workouts: many(workouts),
  routineDays: many(routineDays),
  dayCompletions: many(dayCompletions),
  routineExercises: many(routineExercises),
  bodyweightEntries: many(bodyweightEntries),
}));

export const workoutsRelations = relations(workouts, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [workouts.userId],
    references: [profiles.id],
  }),
  exercises: many(exercises),
}));

export const exercisesRelations = relations(exercises, ({ one, many }) => ({
  workout: one(workouts, {
    fields: [exercises.workoutId],
    references: [workouts.id],
  }),
  sets: many(sets),
}));

export const setsRelations = relations(sets, ({ one }) => ({
  exercise: one(exercises, {
    fields: [sets.exerciseId],
    references: [exercises.id],
  }),
}));

export const routineDaysRelations = relations(routineDays, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [routineDays.userId],
    references: [profiles.id],
  }),
  exercises: many(routineExercises),
}));

export const routineExercisesRelations = relations(routineExercises, ({ one }) => ({
  profile: one(profiles, {
    fields: [routineExercises.userId],
    references: [profiles.id],
  }),
  routineDay: one(routineDays, {
    fields: [routineExercises.routineDayId],
    references: [routineDays.id],
  }),
}));

export const dayCompletionsRelations = relations(dayCompletions, ({ one }) => ({
  profile: one(profiles, {
    fields: [dayCompletions.userId],
    references: [profiles.id],
  }),
}));

export const bodyweightEntriesRelations = relations(bodyweightEntries, ({ one }) => ({
  profile: one(profiles, {
    fields: [bodyweightEntries.userId],
    references: [profiles.id],
  }),
}));
