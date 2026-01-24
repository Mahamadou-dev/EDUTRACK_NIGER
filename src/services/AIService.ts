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

    // Difficultés par matière (standard Niger: < 5/10 est critique)
    subjects.forEach((subject) => {
      const avg = report.subjectAverages[subject.id];
      if (avg !== undefined && avg < 5) {
        insights.push({
          type: "warning",
          message: `Déficit critique en ${subject.name} (${avg.toFixed(1)}/10). Un renforcement pédagogique est urgent.`,
          subjectId: subject.id,
        });
      } else if (avg !== undefined && avg >= 8) {
        insights.push({
          type: "success",
          message: `Excellente maîtrise en ${subject.name}.`,
          subjectId: subject.id,
        });
      }
    });

    // Excellence générale (standard Niger: >= 8/10 est excellent)
    if (report.generalAverage >= 8) {
      insights.push({
        type: "success",
        message: "Élève exemplaire. Félicitations du conseil des maîtres recommandées.",
      });
    }

    // Risque de redoublement / non-passage
    if (report.generalAverage < 5) {
      insights.push({
        type: "warning",
        message: "Moyenne globale insuffisante. Risque élevé de non-passage au niveau supérieur.",
      });
    }

    // Progrès possibles
    if (report.generalAverage >= 5 && report.generalAverage < 6.5) {
      insights.push({
        type: "info",
        message: "Passable. Des efforts supplémentaires sont nécessaires pour consolider les acquis.",
      });
    }

    return insights;
  },
};
