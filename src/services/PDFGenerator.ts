// @ts-ignore
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { StudentReport } from './GradeCalculator';
import { Student, Subject, Class } from '../db/schema';

// Template HTML pour le bulletin
const HTML_TEMPLATE = `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bulletin de Notes</title>
    <style>
        body { font-family: 'Helvetica', sans-serif; padding: 20px; }
        .header { text-align: center; margin-bottom: 20px; text-transform: uppercase; font-weight: bold; }
        .school-info { text-align: center; font-size: 18px; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        .student-info td { padding: 5px; }
        table.grades { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table.grades th, table.grades td { border: 1px solid #000; padding: 8px; text-align: center; }
        table.grades th { background-color: #f0f0f0; }
        table.grades td.subject { text-align: left; font-weight: bold; }
        .footer { margin-top: 40px; display: flex; justify-content: space-between; }
        .signature { width: 40%; text-align: center; border-top: 1px solid #000; padding-top: 10px; }
        .summary { margin-top: 20px; border: 1px solid #000; padding: 10px; }
    </style>
</head>
<body>
    <div class="header">
        RÉPUBLIQUE DU NIGER<br>
        MINISTÈRE DES ENSEIGNEMENTS SECONDAIRES
    </div>
    <div class="school-info">
        {{SCHOOL_NAME}}
    </div>
    <div class="title" style="text-align: center; font-size: 20px; font-weight: bold; margin-bottom: 20px; text-decoration: underline;">
        BULLETIN DE NOTES - {{TRIMESTER}} TRIMESTRE
    </div>
    <table class="student-info">
        <tr>
            <td><strong>Nom & Prénom:</strong> {{STUDENT_NAME}}</td>
            <td><strong>Classe:</strong> {{CLASS_NAME}}</td>
        </tr>
        <tr>
            <td><strong>Matricule:</strong> {{STUDENT_ID}}</td>
            <td><strong>Année Scolaire:</strong> {{YEAR}}</td>
        </tr>
    </table>
    <table class="grades">
        <thead>
            <tr>
                <th>Matière</th>
                <th>Moyenne</th>
                <th>Coef.</th>
                <th>Points</th>
                <th>Appréciation</th>
            </tr>
        </thead>
        <tbody>
            {{ROWS}}
        </tbody>
        <tfoot>
            <tr style="font-weight: bold; background-color: #e0e0e0;">
                <td style="text-align: right;">TOTAL</td>
                <td>{{GENERAL_AVERAGE}} / 20</td>
                <td>{{TOTAL_COEFF}}</td>
                <td>{{TOTAL_POINTS}}</td>
                <td>{{RANK_TEXT}}</td>
            </tr>
        </tfoot>
    </table>
    <div class="summary">
        <strong>Moyenne Générale:</strong> {{GENERAL_AVERAGE}} / 20<br>
        <strong>Rang:</strong> {{RANK}}<br>
        <strong>Décision du Conseil:</strong> {{DECISION}}
    </div>
    <div class="footer">
        <div class="signature">Le Professeur Principal</div>
        <div class="signature">Le Directeur / Proviseur</div>
    </div>
</body>
</html>
`;

export const PDFGenerator = {
    generateReportCard: async (
        student: Student,
        cls: Class,
        report: StudentReport,
        subjects: Subject[],
        trimester: number
    ) => {

        let rows = '';
        let totalPoints = 0;
        let totalCoeff = 0;

        subjects.forEach((subject) => {
            const avg = report.subjectAverages[subject.id] || 0;
            const points = avg * subject.coefficient;

            totalPoints += points;
            totalCoeff += subject.coefficient;

            let appreciation = '';
            if (avg < 10) appreciation = 'Insuffisant';
            else if (avg < 12) appreciation = 'Passable';
            else if (avg < 14) appreciation = 'Assez Bien';
            else if (avg < 16) appreciation = 'Bien';
            else appreciation = 'Très Bien';

            rows += `
                <tr>
                    <td class="subject">${subject.name}</td>
                    <td>${avg.toFixed(2)}</td>
                    <td>${subject.coefficient}</td>
                    <td>${points.toFixed(2)}</td>
                    <td>${appreciation}</td>
                </tr>
            `;
        });

        let html = HTML_TEMPLATE
            .replace('{{SCHOOL_NAME}}', 'C.E.S EXCELLENCE NIAMEY')
            .replace('{{TRIMESTER}}', String(trimester))
            .replace('{{STUDENT_NAME}}', student.name)
            .replace('{{CLASS_NAME}}', cls.name)
            .replace('{{STUDENT_ID}}', String(student.id))
            .replace('{{YEAR}}', cls.year)
            .replace('{{ROWS}}', rows)
            .replace('{{GENERAL_AVERAGE}}', report.generalAverage.toFixed(2))
            .replace('{{TOTAL_COEFF}}', String(totalCoeff))
            .replace('{{TOTAL_POINTS}}', totalPoints.toFixed(2))
            .replace('{{RANK_TEXT}}', `${report.rank}e`)
            .replace('{{RANK}}', `${report.rank}e`)
            .replace('{{DECISION}}', report.generalAverage >= 10 ? 'Admis' : 'Échoué');

        const { uri } = await printToFileAsync({ html });

        return uri;
    },

    sharePDF: async (uri: string) => {
        await shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    }
};
