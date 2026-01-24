import { eq, sql, and } from "drizzle-orm";
import { db } from "../db/client";
import {
  teachers,
  classes,
  students,
  subjects,
  exams,
  grades,
  NewTeacher,
  NewClass,
  NewStudent,
  NewSubject,
  NewExam,
  NewGrade,
  Teacher,
  Class,
  Student,
  Subject,
  Exam,
  Grade
} from "../db/schema";

export const SchoolService = {
  // --------------------
  // TEACHERS (Auth)
  // --------------------
  registerTeacher: async (data: NewTeacher): Promise<Teacher> => {
    const result = await db.insert(teachers).values(data).returning();
    return result[0];
  },

  getTeacherByPhone: async (phone: string): Promise<Teacher | undefined> => {
    const result = await db.select().from(teachers).where(eq(teachers.phone, phone));
    return result[0];
  },

  updateTeacher: async (id: number, data: Partial<NewTeacher>) => {
    const result = await db.update(teachers).set(data).where(eq(teachers.id, id)).returning();
    return result[0];
  },

  getAllTeachers: async (): Promise<Teacher[]> => {
    return await db.select().from(teachers);
  },

  // --------------------
  // CLASSES
  // --------------------
  getClasses: async (teacherId: number): Promise<(Class & { studentCount: number })[]> => {
    console.log("Fetching classes for teacherId:", teacherId);
    const classList = await db.select().from(classes).where(eq(classes.teacherId, teacherId));
    console.log(`Found ${classList.length} classes.`);

    const results = [];
    for (const cls of classList) {
      const studentList = await db.select().from(students).where(eq(students.classId, cls.id));
      console.log(`Class ${cls.name} (ID: ${cls.id}) has ${studentList.length} students.`);
      results.push({ ...cls, studentCount: studentList.length });
    }
    return results;
  },

  addClass: async (classData: NewClass) => {
    return await db.insert(classes).values(classData).returning();
  },

  getClassById: async (id: number): Promise<Class | undefined> => {
    const result = await db.select().from(classes).where(eq(classes.id, id));
    return result[0];
  },

  // --------------------
  // STUDENTS
  // --------------------
  getStudentsByClass: async (classId: number): Promise<Student[]> => {
    return await db.select().from(students).where(eq(students.classId, classId));
  },

  addStudent: async (studentData: NewStudent) => {
    return await db.insert(students).values(studentData).returning();
  },

  // --------------------
  // SUBJECTS
  // --------------------
  getSubjectsByClass: async (classId: number): Promise<Subject[]> => {
    return await db.select().from(subjects).where(eq(subjects.classId, classId));
  },

  getSubjectById: async (id: number): Promise<Subject | undefined> => {
    const result = await db.select().from(subjects).where(eq(subjects.id, id));
    return result[0];
  },

  addSubject: async (subjectData: NewSubject) => {
    return await db.insert(subjects).values(subjectData).returning();
  },

  // --------------------
  // EXAMS
  // --------------------
  getExamsBySubject: async (subjectId: number): Promise<Exam[]> => {
    return await db.select().from(exams).where(eq(exams.subjectId, subjectId));
  },

  getExamById: async (id: number): Promise<Exam | undefined> => {
    const result = await db.select().from(exams).where(eq(exams.id, id));
    return result[0];
  },

  addExam: async (examData: NewExam) => {
    console.log("SchoolService: Adding exam", examData);
    const result = await db.insert(exams).values(examData).returning();
    console.log("SchoolService: Exam created", result[0]);
    return result;
  },

  getStudent: async (id: number): Promise<Student | undefined> => {
    const result = await db.select().from(students).where(eq(students.id, id));
    return result[0];
  },

  getGradesByStudent: async (studentId: number): Promise<Grade[]> => {
    return await db.select().from(grades).where(eq(grades.studentId, studentId));
  },

  getSubjects: async (): Promise<Subject[]> => {
    return await db.select().from(subjects);
  },

  // --------------------
  // GRADES
  // --------------------
  addGrade: async (gradeData: NewGrade) => {
    return await db.insert(grades).values(gradeData).returning();
  },

  getGradesByExam: async (examId: number): Promise<Grade[]> => {
    return await db.select().from(grades).where(eq(grades.examId, examId));
  },

  // --------------------
  // STATS & EVALUATION
  // --------------------

  // Calculate Average for a specific Subject
  getStudentSubjectAverage: async (studentId: number, subjectId: number, trimester: number = 1): Promise<{ average: number, totalCoef: number }> => {
    // 1. Get all exams for this subject
    const subjectExams = await db.select().from(exams).where(
      and(eq(exams.subjectId, subjectId) /*, eq(exams.trimester, trimester) - Add this field to schema if needed, assuming exams have dates */)
    );

    if (subjectExams.length === 0) return { average: 0, totalCoef: 0 };

    let totalPoints = 0;
    let totalCoef = 0;

    for (const exam of subjectExams) {
      // 2. Get grade for this exam
      const gradeResults = await db.select().from(grades).where(
        and(eq(grades.examId, exam.id), eq(grades.studentId, studentId))
      );

      if (gradeResults.length > 0) {
        const grade = gradeResults[0];
        // Normalize to /20 if maxScore is different? For simplicity assume linear scaling to 20 for average calc
        const normalizedValue = (grade.value / exam.maxScore) * 20;

        totalPoints += normalizedValue * exam.coefficient;
        totalCoef += exam.coefficient;
      }
    }

    return {
      average: totalCoef > 0 ? parseFloat((totalPoints / totalCoef).toFixed(2)) : 0,
      totalCoef
    };
  },

  // Calculate Global Average for a Student (across all subjects)
  getStudentGlobalAverage: async (studentId: number, classId: number, trimester: number = 1) => {
    // 1. Get all subjects for the class
    const classSubjects = await db.select().from(subjects).where(eq(subjects.classId, classId));

    let totalWeightedAverage = 0;
    let totalSubjectCoefs = 0;
    const subjectDetails = [];

    for (const subject of classSubjects) {
      const { average, totalCoef } = await SchoolService.getStudentSubjectAverage(studentId, subject.id, trimester);

      // Only include if there were exams (totalCoef > 0) or if we strictly count all subjects (usually we count effective subjects)
      // Let's count it if there's a coefficient defined for the subject

      if (totalCoef > 0) { // meaning exams were taken
        totalWeightedAverage += average * subject.coefficient;
        totalSubjectCoefs += subject.coefficient;
      }

      subjectDetails.push({
        subjectName: subject.name,
        subjectCoef: subject.coefficient,
        average: average,
        examsTaken: totalCoef > 0
      });
    }

    const globalAverage = totalSubjectCoefs > 0 ? parseFloat((totalWeightedAverage / totalSubjectCoefs).toFixed(2)) : 0;

    return {
      studentId,
      globalAverage,
      details: subjectDetails
    };
  },

  // Get Rankings for the whole Class
  getClassRankings: async (classId: number, trimester: number = 1) => {
    const classStudents = await db.select().from(students).where(eq(students.classId, classId));

    const rankings = [];

    for (const student of classStudents) {
      const stats = await SchoolService.getStudentGlobalAverage(student.id, classId, trimester);
      rankings.push({
        student,
        average: stats.globalAverage,
        details: stats.details
      });
    }

    // Sort descending by average
    rankings.sort((a, b) => b.average - a.average);

    // Assign rank
    return rankings.map((item, index) => ({ ...item, rank: index + 1 }));
  },

  // Get Global Stats for Teacher Dashboard
  getGlobalStats: async (teacherId: number) => {
    const myClasses = await db.select().from(classes).where(eq(classes.teacherId, teacherId));
    let totalStudents = 0;

    for (const cls of myClasses) {
      const classStudents = await db.select().from(students).where(eq(students.classId, cls.id));
      totalStudents += classStudents.length;
    }

    return {
      totalClasses: myClasses.length,
      totalStudents
    };
  }
};
