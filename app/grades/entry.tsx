import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { Student, Exam, Subject } from '@/db/schema';
import { ScreenHeader } from '@/components/common';

export default function GradeEntryScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams();

    // We expect examId to be passed
    const examId = params.examId ? parseInt(params.examId as string) : 0;

    const [exam, setExam] = useState<Exam | undefined>(undefined);
    const [subject, setSubject] = useState<Subject | undefined>(undefined);
    const [students, setStudents] = useState<Student[]>([]);
    const [grades, setGrades] = useState<Record<number, string>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (examId) {
            loadData();
        }
    }, [examId]);

    const loadData = async () => {
        try {
            setLoading(true);
            // 1. Get Exam
            const examData = await SchoolService.getExamById(examId);
            if (!examData) throw new Error("Exam not found");
            setExam(examData);

            // 2. Get Subject (to know classId)
            const subjectData = await SchoolService.getSubjectById(examData.subjectId);
            if (!subjectData) throw new Error("Subject not found");
            setSubject(subjectData);

            // 3. Get Students (from class)
            const studentsData = await SchoolService.getStudentsByClass(subjectData.classId);
            setStudents(studentsData);

            // 4. Get Existing Grades
            const existingGrades = await SchoolService.getGradesByExam(examId);
            const gradesMap: Record<number, string> = {};
            existingGrades.forEach(g => {
                gradesMap[g.studentId] = g.value.toString();
            });
            setGrades(gradesMap);

        } catch (error) {
            console.error(error);
            Alert.alert("Erreur", "Impossible de charger les données.");
            router.back();
        } finally {
            setLoading(false);
        }
    };

    const handleGradeChange = (studentId: number, value: string) => {
        // Validate input (numeric, max score)
        if (value === '') {
            setGrades(prev => ({ ...prev, [studentId]: value }));
            return;
        }

        const numValue = parseFloat(value);
        if (!isNaN(numValue) && numValue >= 0 && numValue <= (exam?.maxScore || 20)) {
            setGrades(prev => ({ ...prev, [studentId]: value }));
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const promises = Object.entries(grades).map(async ([studentIdStr, value]) => {
                if (!value) return;
                await SchoolService.addGrade({
                    examId: examId,
                    studentId: parseInt(studentIdStr),
                    value: parseFloat(value),
                    // comment: '' 
                });
            });

            await Promise.all(promises);
            Alert.alert("Succès", "Notes enregistrées.");
            router.back();
        } catch (error) {
            Alert.alert("Erreur", "Sauvegarde échouée.");
            console.error(error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#1e1b4b', justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator color="#f59e0b" size="large" />
            </View>
        );
    }

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScreenHeader
                    title={exam?.name || 'Saisie des notes'}
                    subtitle={`${subject?.name || '-'} • ${exam?.type || '-'}`}
                    breadcrumbs={[
                        { label: 'Classes', href: '/classes' },
                        { label: 'Examen', href: `/subjects/${exam?.subjectId}` },
                        { label: 'Notes' }
                    ]}
                    rightAction={{
                        icon: `/${exam?.maxScore || 20}`,
                        onPress: () => { }
                    }}
                />

                <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16, overflow: 'hidden' }}>
                    <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 32 }}>
                        <FlatList
                            data={students}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={{ paddingBottom: 20 }}
                            renderItem={({ item }) => (
                                <View style={{ backgroundColor: 'white', padding: 20, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <View style={{ flex: 1, marginRight: 16 }}>
                                        <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>{item.name}</Text>
                                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 }}>
                                            {item.gender === 'M' ? 'Garçon' : 'Fille'}
                                        </Text>
                                    </View>

                                    <TextInput
                                        style={{ backgroundColor: '#eff6ff', width: 96, height: 64, borderRadius: 16, textAlign: 'center', fontSize: 20, fontWeight: '900', color: '#1e1b4b', borderWidth: 2, borderColor: 'rgba(238, 242, 255, 0.3)' }}
                                        keyboardType="numeric"
                                        placeholder="--"
                                        value={grades[item.id] || ''}
                                        onChangeText={(text) => handleGradeChange(item.id, text)}
                                        maxLength={5}
                                    />
                                </View>
                            )}
                            ListEmptyComponent={
                                <View style={{ marginTop: 40, alignItems: 'center' }}>
                                    <Text style={{ color: '#94a3b8' }}>Aucun élève dans cette classe.</Text>
                                </View>
                            }
                        />
                    </View>

                    {/* Save Button Fixed at Bottom */}
                    <View style={{ paddingHorizontal: 24, paddingBottom: 32, paddingTop: 16, backgroundColor: '#fdfcfb', borderTopWidth: 1, borderTopColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 15 }}>
                        <TouchableOpacity
                            onPress={handleSave}
                            disabled={saving}
                            style={{ backgroundColor: '#1e1b4b', paddingVertical: 20, borderRadius: 32, alignItems: 'center', shadowColor: '#1e1b4b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 }}
                        >
                            {saving ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 3 }}>Enregistrer les Notes</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}
