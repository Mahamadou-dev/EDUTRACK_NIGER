import { eq } from "drizzle-orm";
import { db } from "../db/client";
import {
  classes,
  students,
  subjects,
  grades,
  NewClass,
  NewStudent,
  NewSubject,
  NewGrade,
  Class,
  Student,
  Subject,
  Grade,
} from "../db/schema";

export const SchoolService = {
  // --------------------
  // CLASSES
  // --------------------

  getClasses: async (): Promise<Class[]> => {
    return await db.select().from(classes);
  },

  addClass: async (classData: NewClass) => {
    return await db.insert(classes).values(classData).returning();
  },

  getClassById: async (id: number): Promise<Class | undefined> => {
    const result = await db
      .select()
      .from(classes)
      .where(eq(classes.id, id));
    return result[0];
  },

  // --------------------
  // STUDENTS
  // --------------------

  getStudentsByClass: async (classId: number): Promise<Student[]> => {
    return await db
      .select()
      .from(students)
      .where(eq(students.classId, classId));
  },

  addStudent: async (studentData: NewStudent) => {
    return await db.insert(students).values(studentData).returning();
  },

  // --------------------
  // SUBJECTS
  // --------------------

  getSubjects: async (): Promise<Subject[]> => {
    return await db.select().from(subjects);
  },

  addSubject: async (subjectData: NewSubject) => {
    return await db.insert(subjects).values(subjectData).returning();
  },

  // --------------------
  // GRADES
  // --------------------

  addGrade: async (gradeData: NewGrade) => {
    return await db.insert(grades).values(gradeData).returning();
  },

  getGradesByStudent: async (studentId: number): Promise<Grade[]> => {
    return await db
      .select()
      .from(grades)
      .where(eq(grades.studentId, studentId));
  },

  getGradesByClassSubject: async (
    classId: number,
    subjectId: number,
    trimester: number
  ): Promise<Grade[]> => {
    const classStudents = await db
      .select()
      .from(students)
      .where(eq(students.classId, classId));

    const studentIds = classStudents.map((s) => s.id);

    if (studentIds.length === 0) return [];

    const allSubjectGrades = await db
      .select()
      .from(grades)
      .where(eq(grades.subjectId, subjectId));

    return allSubjectGrades.filter(
      (g) => studentIds.includes(g.studentId) && g.trimester === trimester
    );
  },

  getAllGrades: async (): Promise<Grade[]> => {
    return await db.select().from(grades);
  },
};
