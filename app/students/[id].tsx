import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';
import { GradeCalculator, StudentReport } from '@/services/GradeCalculator';
import { PDFGenerator } from '@/services/PDFGenerator';
import { Student, Grade, Class } from '@/db/schema';

export default function StudentDetailScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { id } = useLocalSearchParams();
    const studentId = Number(id);

    const [student, setStudent] = useState<Student | null>(null);
    const [cls, setCls] = useState<Class | null>(null);
    const [grades, setGrades] = useState<Grade[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [studentId]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [s, g] = await Promise.all([
                SchoolService.getStudent(studentId),
                SchoolService.getGradesByStudent(studentId)
            ]);

            if (s) {
                const c = await SchoolService.getClassById(s.classId);
                setStudent(s);
                setCls(c || null);
            }
            setGrades(g);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleGeneratePDF = async () => {
        if (!student || !cls) return;
        try {
            const subjects = await SchoolService.getSubjects();
            const report = GradeCalculator.calculateTrimesterReport(
                student.id,
                student.name,
                grades,
                subjects,
                1
            );
            await PDFGenerator.generateStudentReport(student, report, "École Primaire", "M. l'Enseignant");
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#fdfcfb', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color="#1e1b4b" size="large" />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}>
            <StatusBar barStyle="light-content" />

            <View style={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 }}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', width: 96, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', marginBottom: 32 }}
                >
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold', textAlign: 'center' }}>Retour</Text>
                </TouchableOpacity>
                <Text style={{ color: 'white', fontSize: 32, fontWeight: '900', letterSpacing: -1.5 }}>{student?.name}</Text>
                <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2, marginTop: 8 }}>Dossier Scolaire Individuel</Text>
            </View>

            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -24, padding: 32 }}>
                <ScrollView showsVerticalScrollIndicator={false}>

                    <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, alignItems: 'center', marginBottom: 32 }}>
                        <View style={{ width: 80, height: 80, backgroundColor: '#eef2ff', borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                            <Text style={{ fontSize: 40, color: '#a5b4fc' }}>👤</Text>
                        </View>
                        <Text style={{ color: '#1e1b4b', fontSize: 20, fontWeight: '900', letterSpacing: -0.5 }}>{student?.name}</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 }}>Classe: {cls?.name || 'Non assignée'}</Text>
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={handleGeneratePDF}
                        style={{ backgroundColor: '#f59e0b', paddingVertical: 20, borderRadius: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: '#d97706', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10, marginBottom: 40 }}
                    >
                        <Text style={{ fontSize: 24, marginRight: 16 }}>📄</Text>
                        <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 }}>Générer Bulletin PDF</Text>
                    </TouchableOpacity>

                    <Text style={{ color: '#1e1b4b', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 24 }}>Historique des Notes</Text>

                    {grades.length === 0 ? (
                        <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                            <Text style={{ color: '#94a3b8', fontSize: 12, fontStyle: 'italic' }}>Aucune note enregistrée pour cet élève.</Text>
                        </View>
                    ) : (
                        grades.map((g, i) => (
                            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, marginBottom: 12 }}>
                                <View style={{ width: 40, height: 40, backgroundColor: '#f8fafc', borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                                    <Text style={{ color: '#cbd5e1', fontWeight: 'bold' }}>#</Text>
                                </View>
                                <View style={{ marginLeft: 16, flex: 1 }}>
                                    <Text style={{ color: '#1e1b4b', fontWeight: 'bold', fontSize: 14 }}>Note Trimestrielle</Text>
                                    <Text style={{ color: '#94a3b8', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>{new Date(g.createdAt).toLocaleDateString()}</Text>
                                </View>
                                <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 18 }}>{g.value}/10</Text>
                            </View>
                        ))
                    )}

                </ScrollView>
            </View>
        </View>
    );
}
