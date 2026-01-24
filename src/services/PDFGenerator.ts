import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Student, Subject, Grade } from '../db/schema';
import { GradeCalculator, StudentReport } from './GradeCalculator';

export const PDFGenerator = {
    generateStudentReport: async (
        student: Student,
        report: StudentReport,
        schoolName: string,
        teacherName: string
    ) => {
        const html = `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #1e293b; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 4px solid #4f46e5; padding-bottom: 20px; }
            .republique { font-size: 12px; font-weight: 900; letter-spacing: 2px; color: #f97316; margin-bottom: 5px; }
            .title { font-size: 28px; font-weight: 900; margin: 10px 0; }
            .info-section { display: flex; justify-content: space-between; margin-bottom: 40px; }
            .info-box { font-size: 14px; }
            .label { color: #64748b; font-weight: bold; font-size: 10px; text-transform: uppercase; }
            .value { font-size: 16px; font-weight: 900; }
            
            table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            th { background: #f8fafc; text-align: left; padding: 12px; border-bottom: 2px solid #e2e8f0; font-size: 12px; text-transform: uppercase; }
            td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
            .avg-col { font-weight: 900; color: #4f46e5; }
            
            .summary { background: #4f46e5; color: white; padding: 20px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; }
            .summary-title { font-weight: 900; font-size: 18px; }
            .summary-value { font-size: 32px; font-weight: 900; }
            
            .footer { margin-top: 60px; display: flex; justify-content: space-between; }
            .signature { border-top: 1px solid #e2e8f0; width: 200px; text-align: center; padding-top: 10px; font-size: 12px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="republique">RÉPUBLIQUE DU NIGER</div>
            <div class="label">Ministère de l'Éducation Nationale</div>
            <div class="title">BULLETIN DE NOTES</div>
            <div class="value">Trimestre ${report.trimester}</div>
          </div>

          <div class="info-section">
            <div class="info-box">
              <div class="label">Établissement</div>
              <div class="value">${schoolName}</div>
              <div class="label" style="margin-top:10px">Enseignant</div>
              <div class="value">${teacherName}</div>
            </div>
            <div class="info-box" style="text-align:right">
              <div class="label">Nom de l'Élève</div>
              <div class="value">${student.name}</div>
              <div class="label" style="margin-top:10px">ID Matricule</div>
              <div class="value">#${student.id}</div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Discipline</th>
                <th>Coeff.</th>
                <th>Moyenne</th>
                <th style="text-align:right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${report.details
                .map(
                    (d) => `
                <tr>
                  <td><b>${d.subjectName}</b></td>
                  <td>${d.coefficient}</td>
                  <td class="avg-col">${d.average.toFixed(2)} / 10</td>
                  <td style="text-align:right">${d.totalPoints.toFixed(2)} / ${d.maxPoints}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>

          <div class="summary">
            <div>
              <div class="summary-title">Moyenne Générale</div>
              <div style="font-size: 12px; opacity: 0.8">Résultat global du trimestre</div>
            </div>
            <div class="summary-value">${report.generalAverage.toFixed(2)} / 10</div>
          </div>

          <div class="footer">
            <div class="signature">L'Enseignant</div>
            <div class="signature">Le Directeur</div>
            <div class="signature">Parent / Tuteur</div>
          </div>
        </body>
      </html>
    `;

        try {
            const { uri } = await Print.printToFileAsync({ html });
            await Sharing.shareAsync(uri);
        } catch (error) {
            console.error('Error generating PDF:', error);
            throw error;
        }
    },
};
