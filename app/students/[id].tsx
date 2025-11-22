import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';
import { GradeCalculator, StudentReport } from '@/services/GradeCalculator';
import { PDFGenerator } from '@/services/PDFGenerator';
import { Student, Grade, Class } from '@/db/schema';

export default function StudentDetailScreen() {
    const { id } = useLocalSearchParams();
    const studentId = Number(id);

    const [student, setStudent] = useState<Student | null>(null);
    const [cls, setCls] = useState<Class | null>(null);
    const [grades, setGrades] = useState<Grade[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                // call service methods at runtime (cast to any) and provide fallbacks if some helpers are not declared on the type
                const s =
                    await (SchoolService as any).getStudent?.(studentId)
                    ?? (await (SchoolService as any).getStudents?.())?.find((st: any) => st.id === studentId)
                    ?? null;

                const c =
                    s
                    ? await (SchoolService as any).getClassById?.(s.classId)
                      ?? (await (SchoolService as any).getClasses?.())?.find((cl: any) => cl.id === s.classId)
                      ?? null
                    : null;

                const g =
                    await (SchoolService as any).getGradesByStudent?.(studentId)
                    ?? (await (SchoolService as any).getAllGrades?.())?.filter((gr: any) => gr.studentId === studentId)
                    ?? [];

                setStudent(s);
                setCls(c);
                setGrades(g);
            } catch (err) {
                console.error("Erreur lors du chargement:", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [studentId]);

    const handleGeneratePDF = async () => {
        try {
            if (!student || !cls) return;

            // 1 — Moyennes par matière
            const subjectAverages: Record<number, number> = {};
            const uniqueSubjects = [...new Set(grades.map(g => g.subjectId))];

            uniqueSubjects.forEach(subjectId => {
                const subjectGrades = grades.filter(g => g.subjectId === subjectId);
                subjectAverages[subjectId] = GradeCalculator.calculateSubjectAverage(subjectGrades);
            });

            // 2 — Liste minimale des matières (préparée avant le calcul de la moyenne générale)
            const subjects = uniqueSubjects.map(id => ({
                id,
                name: `Matière ${id}`,
                coefficient: 1,
                grade: subjectAverages[id],
            }));

            // 3 — Moyenne générale
            const generalAverage = GradeCalculator.calculateTrimesterAverage(subjectAverages, subjects);

            // 4 — Report
            const report: StudentReport = {
                studentId: student.id,
                subjectAverages,
                generalAverage,
            };

            // 5 — Génération PDF
            const uri = await PDFGenerator.generateReportCard(student, cls, report, subjects, 1);
            if (!uri) return console.warn("PDF non généré");

            await PDFGenerator.sharePDF(uri);
        } catch (err) {
            console.error("Erreur PDF:", err);
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" color="#0000ff" className="mt-10" />;
    }

    return (
        <ScrollView className="flex-1 bg-gray-50 p-4">
            <View className="bg-white p-6 rounded-xl shadow-sm mb-6 items-center">
                <View className="w-20 h-20 bg-gray-200 rounded-full mb-4" />
                <Text className="text-xl font-bold text-gray-800">
                    {student?.name ?? `Élève #${studentId}`}
                </Text>
                <Text className="text-gray-500">
                    Classe : {cls?.name ?? '—'}
                </Text>
            </View>

            <TouchableOpacity
                className="bg-indigo-600 py-4 rounded-xl items-center mb-6"
                onPress={handleGeneratePDF}
            >
                <Text className="text-white font-bold">📄 Télécharger Bulletin T1</Text>
            </TouchableOpacity>

            <Text className="font-bold text-gray-700 mb-2">Dernières Notes</Text>

            {grades.map((g, i) => (
                <View key={i} className="bg-white p-3 rounded-lg mb-2 flex-row justify-between">
                    <Text className="text-gray-800">Matière {g.subjectId}</Text>
                    <Text className="font-bold text-blue-600">{g.value}/20</Text>
                </View>
            ))}
        </ScrollView>
    );
}
