import { Grade, Subject } from "../db/schema";

export interface SubjectAverage {
  subjectId: number;
  subjectName: string;
  average: number;
  coefficient: number;
  totalPoints: number;
  maxPoints: number;
}

export interface StudentReport {
  studentId: number;
  studentName: string;
  subjectAverages: { [key: number]: number };
  details: SubjectAverage[];
  generalAverage: number;
  totalPoints: number;
  totalCoefficients: number;
  trimester: number;
}

export const GradeCalculator = {
  calculateTrimesterReport: (
    studentId: number,
    studentName: string,
    grades: Grade[],
    subjects: Subject[],
    trimester: number
  ): StudentReport => {
    const trimesterGrades = grades.filter((g) => g.trimester === trimester && g.studentId === studentId);
    const details: SubjectAverage[] = [];
    let totalPoints = 0;
    let totalCoefficients = 0;
    const subjectAveragesMap: { [key: number]: number } = {};

    subjects.forEach((subject) => {
      const subjectGrades = trimesterGrades.filter(
        (g) => g.subjectId === subject.id
      );

      if (subjectGrades.length > 0) {
        const sumOn10 = subjectGrades.reduce((acc: number, g: Grade) => acc + (g.value / g.maxLevel) * 10, 0);
        const avgOn10 = sumOn10 / subjectGrades.length;

        const weightedPoints = avgOn10 * subject.coefficient;

        details.push({
          subjectId: subject.id,
          subjectName: subject.name,
          average: avgOn10,
          coefficient: subject.coefficient,
          totalPoints: weightedPoints,
          maxPoints: 10 * subject.coefficient
        });

        subjectAveragesMap[subject.id] = avgOn10;
        totalPoints += weightedPoints;
        totalCoefficients += subject.coefficient;
      }
    });

    const generalAverage = totalCoefficients > 0 ? totalPoints / totalCoefficients : 0;

    return {
      studentId,
      studentName,
      subjectAverages: subjectAveragesMap,
      details,
      generalAverage,
      totalPoints,
      totalCoefficients,
      trimester,
    };
  },

  calculateSubjectAverage: (grades: Grade[]): number => {
    if (grades.length === 0) return 0;
    const sumOn10 = grades.reduce((acc: number, g: Grade) => acc + (g.value / g.maxLevel) * 10, 0);
    return sumOn10 / grades.length;
  },

  calculateTrimesterAverage: (subjectAverages: Record<number, number>, subjects: any[]): number => {
    let totalPoints = 0;
    let totalCoeffs = 0;
    subjects.forEach(s => {
      const avg = subjectAverages[s.id];
      if (avg !== undefined) {
        totalPoints += avg * s.coefficient;
        totalCoeffs += s.coefficient;
      }
    });
    return totalCoeffs > 0 ? totalPoints / totalCoeffs : 0;
  }
};
