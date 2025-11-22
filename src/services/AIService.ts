import { StudentReport } from "./GradeCalculator";
import { Subject } from "../db/schema";

export interface Insight {
  type: "warning" | "success" | "info";
  message: string;
  subjectId?: number;
}

export const AIService = {
  analyzePerformance: (
    report: StudentReport,
    subjects: Subject[]
  ): Insight[] => {
    const insights: Insight[] = [];

    // Difficultés par matière
    subjects.forEach((subject) => {
      const avg = report.subjectAverages[subject.id];
      if (avg !== undefined && avg < 10) {
        insights.push({
          type: "warning",
          message: `Difficultés en ${subject.name} (${avg.toFixed(
            1
          )}/20). Soutien recommandé.`,
          subjectId: subject.id,
        });
      }
    });

    // Excellence générale
    if (report.generalAverage >= 16) {
      insights.push({
        type: "success",
        message: "Excellent travail ! Continue ainsi.",
      });
    }

    // Risque de redoublement
    if (report.generalAverage < 10) {
      insights.push({
        type: "warning",
        message: "Moyenne générale insuffisante. Risque de redoublement.",
      });
    }

    // Info neutre
    if (report.generalAverage >= 10 && report.generalAverage < 12) {
      insights.push({
        type: "info",
        message: "Résultats moyens. Une légère amélioration est possible.",
      });
    }

    return insights;
  },
};
