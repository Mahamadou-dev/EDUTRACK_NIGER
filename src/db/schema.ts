import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ------- CLASSES -------
export const classes = sqliteTable("classes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  year: text("year").notNull(),
  level: text("level").notNull(),
});

// ------- STUDENTS -------
export const students = sqliteTable("students", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  dob: text("dob"), // ISO string
  gender: text("gender").notNull(),
  parentContact: text("parent_contact"),
  classId: integer("class_id")
    .notNull()
    .references(() => classes.id),
});

// ------- SUBJECTS -------
export const subjects = sqliteTable("subjects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  coefficient: integer("coefficient").notNull().default(1),
});

// ------- GRADES -------
export const grades = sqliteTable("grades", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  studentId: integer("student_id")
    .notNull()
    .references(() => students.id),
  subjectId: integer("subject_id")
    .notNull()
    .references(() => subjects.id),
  value: real("value").notNull(), // Note (0-20)
  type: text("type").notNull(), // EXAM | HOMEWORK | CONTROL
  trimester: integer("trimester").notNull(),
  date: text("date").notNull(), // ISO string
});

// ------- Types -------
export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;

export type Grade = typeof grades.$inferSelect;
export type NewGrade = typeof grades.$inferInsert;
