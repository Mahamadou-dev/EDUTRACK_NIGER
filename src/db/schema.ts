import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// TEACHERS: The core user
export const teachers = sqliteTable('teachers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull().unique(),
  password: text('password').notNull(), // Hashed password
  city: text('city').notNull(),
  commune: text('commune'), // Optional
  establishmentType: text('establishment_type').notNull(), // PRIMAIRE, COLLEGE, LYCEE, AUTRE
  establishmentName: text('establishment_name').notNull(),
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
});

// CLASSES: Attached to a teacher
export const classes = sqliteTable('classes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  teacherId: integer('teacher_id').notNull().references(() => teachers.id),
  name: text('name').notNull(), // ex: "6ème A", "CM2 B"
  level: text('level'), // Optional tag, e.g. "CM2"
  year: text('year').notNull(), // ex: "2025-2026"
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
});

// STUDENTS: Attached to a class
export const students = sqliteTable('students', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  classId: integer('class_id').notNull().references(() => classes.id),
  name: text('name').notNull(), // Full name
  gender: text('gender').notNull(), // M, F
  dob: text('dob'), // Date of birth (optional)
  parentContact: text('parent_contact'), // Optional
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
});

// SUBJECTS: Can be specific to a class (flexible coefficients per class)
export const subjects = sqliteTable('subjects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  classId: integer('class_id').notNull().references(() => classes.id),
  name: text('name').notNull(), // ex: "Maths", "Français"
  coefficient: integer('coefficient').notNull().default(1),
});

// EXAMS: Evaluations created by the teacher for a subject
export const exams = sqliteTable('exams', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  subjectId: integer('subject_id').notNull().references(() => subjects.id),
  name: text('name').notNull(), // ex: "Devoir 1", "Compo 1"
  date: text('date').notNull(),
  maxScore: integer('max_score').notNull().default(20), // Standard Niger: 20 but flexible
  coefficient: integer('coefficient').notNull().default(1), // Weight of this specific exam
  type: text('type').notNull().default('DEVOIR'), // DEVOIR, COMPO, ORAL
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
});

// GRADES: The actual score for a student in an exam
export const grades = sqliteTable('grades', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  examId: integer('exam_id').notNull().references(() => exams.id),
  studentId: integer('student_id').notNull().references(() => students.id),
  value: integer('value').notNull(), // The score
  comment: text('comment'), // Optional teacher observation
  createdAt: text('created_at').notNull().default(new Date().toISOString()),
  updatedAt: text('updated_at').notNull().default(new Date().toISOString()),
});

export const syncMappings = sqliteTable('sync_mappings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  localId: integer('local_id').notNull(),
  entityType: text('entity_type').notNull(), // 'teacher', 'class', etc.
  appwriteId: text('appwrite_id').notNull(),
  syncedAt: text('synced_at').notNull()
});

// TYPES
export type Teacher = typeof teachers.$inferSelect;
export type NewTeacher = typeof teachers.$inferInsert;

export type Class = typeof classes.$inferSelect;
export type NewClass = typeof classes.$inferInsert;

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;

export type Exam = typeof exams.$inferSelect;
export type NewExam = typeof exams.$inferInsert;

export type Grade = typeof grades.$inferSelect;
export type NewGrade = typeof grades.$inferInsert;
