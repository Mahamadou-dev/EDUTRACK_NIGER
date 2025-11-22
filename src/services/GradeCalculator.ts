import { Grade, Subject, Student } from "../db/schema";

export interface StudentReport {
  studentId: number;
  subjectAverages: Record<number, number>;
  generalAverage: number;
  rank?: number;
}

export const GradeCalculator = {
  calculateSubjectAverage: (grades: Grade[]): number => {
    if (grades.length === 0) return 0;

    const sum = grades.reduce((acc, g) => acc + g.value, 0);
    return parseFloat((sum / grades.length).toFixed(2));
  },

  calculateTrimesterAverage: (
    subjectAverages: Record<number, number>,
    subjects: Subject[]
  ): number => {
    let totalPoints = 0;
    let totalCoeff = 0;

    subjects.forEach((s) => {
      const avg = subjectAverages[s.id] || 0;
      totalPoints += avg * s.coefficient;
      totalCoeff += s.coefficient;
    });

    if (totalCoeff === 0) return 0;

    return parseFloat((totalPoints / totalCoeff).toFixed(2));
  },

  generateClassRanking: (
    students: Student[],
    allGrades: Grade[],
    subjects: Subject[],
    trimester: number
  ): StudentReport[] => {
    const reports: StudentReport[] = students.map((student) => {
      const studentGrades = allGrades.filter(
        (g) => g.studentId === student.id && g.trimester === trimester
      );

      const subjectAverages: Record<number, number> = {};
      subjects.forEach((sub) => {
        const g = studentGrades.filter((gr) => gr.subjectId === sub.id);
        subjectAverages[sub.id] =
          GradeCalculator.calculateSubjectAverage(g);
      });

      const generalAverage = GradeCalculator.calculateTrimesterAverage(
        subjectAverages,
        subjects
      );

      return {
        studentId: student.id,
        subjectAverages,
        generalAverage,
      };
    });

    reports.sort((a, b) => b.generalAverage - a.generalAverage);

    reports.forEach((r, i) => {
      r.rank = i + 1;
    });

    return reports;
  },
};
