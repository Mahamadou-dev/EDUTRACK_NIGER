import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Dimensions, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { Class, Student, Subject, Exam } from '@/db/schema';
import { ScreenHeader } from '@/components/common';

type Tab = 'students' | 'subjects' | 'exams';

export default function ClassDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [cls, setCls] = useState<Class | undefined>(undefined);
    const [students, setStudents] = useState<Student[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [exams, setExams] = useState<Exam[]>([]);
    const [activeTab, setActiveTab] = useState<Tab>('students');
    const [loading, setLoading] = useState(true);

    const classId = parseInt(id as string);

    const fetchData = async () => {
        if (!id) return;
        try {
            const [classData, studentData, subjectData] = await Promise.all([
                SchoolService.getClassById(classId),
                SchoolService.getStudentsByClass(classId),
                SchoolService.getSubjectsByClass(classId)
            ]);
            setCls(classData);
            setStudents(studentData);
            setSubjects(subjectData);

            // Fetch exams for all subjects
            const examsPromises = subjectData.map(s => SchoolService.getExamsBySubject(s.id));
            const examsResults = await Promise.all(examsPromises);
            setExams(examsResults.flat());

        } catch (error) {
            console.error("Failed to fetch class details", error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [id])
    );

    const renderStudent = ({ item }: { item: Student }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push({ pathname: '/students/bulletin', params: { studentId: item.id, classId: id } })}
            style={{ backgroundColor: 'white', borderWidth: 1, borderColor: '#f1f5f9', padding: 16, borderRadius: 32, marginBottom: 12, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}
        >
            <View style={{ width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 16, backgroundColor: item.gender === 'F' ? '#fff1f2' : '#eff6ff' }}>
                <Text style={{ fontWeight: '900', fontSize: 20, color: item.gender === 'F' ? '#f43f5e' : '#3b82f6' }}>{item.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 16, letterSpacing: -0.5 }}>{item.name}</Text>
                <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>Élève • #{item.id}</Text>
            </View>
            <View style={{ width: 40, height: 40, backgroundColor: 'rgba(79, 70, 229, 0.05)', borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#a5b4fc', fontSize: 20, fontWeight: 'bold' }}>→</Text>
            </View>
        </TouchableOpacity>
    );

    const renderSubject = ({ item }: { item: Subject }) => (
        <View style={{ backgroundColor: 'white', borderWidth: 1, borderColor: '#f1f5f9', padding: 16, borderRadius: 32, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
            <TouchableOpacity
                onPress={() => router.push(`/subjects/${item.id}`)}
                activeOpacity={0.7}
                style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
            >
                <View style={{ width: 48, height: 48, backgroundColor: '#fffbeb', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
                    <Text style={{ color: '#d97706', fontWeight: '900', fontSize: 18 }}>{item.name.charAt(0)}</Text>
                </View>
                <View>
                    <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 16, letterSpacing: -0.5 }}>{item.name}</Text>
                    <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>Matière</Text>
                </View>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)', marginRight: 12 }}>
                    <Text style={{ color: '#d97706', fontSize: 10, fontWeight: '900' }}>Coef. {item.coefficient}</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push({ pathname: '/exams/add', params: { subjectId: item.id } })}
                    activeOpacity={0.7}
                    style={{ width: 48, height: 48, backgroundColor: '#1e1b4b', borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 6 }}
                >
                    <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>+</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderExam = ({ item }: { item: Exam }) => (
        <TouchableOpacity
            onPress={() => router.push({ pathname: '/grades/entry', params: { examId: item.id } })}
            activeOpacity={0.7}
            style={{ backgroundColor: 'white', borderWidth: 1, borderColor: '#f1f5f9', padding: 16, borderRadius: 32, marginBottom: 12, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}
        >
            <View style={{ width: 48, height: 48, backgroundColor: '#eef2ff', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
                <Text style={{ fontSize: 18 }}>📝</Text>
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 16, letterSpacing: -0.5 }}>{item.name}</Text>
                <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                    {item.type} • {new Date(item.date).toLocaleDateString()}
                </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
                <View style={{ backgroundColor: '#f59e0b', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginBottom: 4 }}>
                    <Text style={{ color: 'white', fontSize: 8, fontWeight: '900' }}>Coef. {item.coefficient}</Text>
                </View>
                <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: 'bold' }}>Saisir →</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title={cls?.name || 'Chargement...'}
                subtitle={`${cls?.level || '-'} • ${cls?.year || '-'} • ${students.length} Élèves`}
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Classes', href: '/classes' },
                    { label: cls?.name || '...' }
                ]}
                rightAction={{
                    icon: '📊',
                    onPress: () => router.push({ pathname: '/classes/stats', params: { classId: id } })
                }}
            />

            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}>
                <View style={{ paddingHorizontal: 24, paddingTop: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <Text style={{ color: '#1e1b4b', fontSize: 18, fontWeight: '900', letterSpacing: -0.5 }}>Gestion de classe</Text>
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => {
                            if (activeTab === 'students') router.push({ pathname: '/students/add', params: { classId } });
                            else if (activeTab === 'subjects') router.push({ pathname: '/subjects/add', params: { classId } });
                            else if (activeTab === 'exams') {
                                if (subjects.length === 0) {
                                    Alert.alert("Info", "Veuillez d'abord ajouter une matière avant de créer une évaluation.");
                                } else {
                                    Alert.alert(
                                        "Nouvelle Évaluation",
                                        "Pour créer une évaluation, veuillez sélectionner une matière dans l'onglet 'Matières' ci-dessous.",
                                        [{ text: "Compris", onPress: () => setActiveTab('subjects') }]
                                    );
                                }
                            }
                        }}
                        style={{ backgroundColor: '#f59e0b', width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 }}
                    >
                        <Text style={{ color: 'white', fontSize: 30, fontWeight: 'bold' }}>+</Text>
                    </TouchableOpacity>
                </View>

                <View style={{ paddingHorizontal: 24 }}>
                    {/* Tabs */}
                    <View style={{ flexDirection: 'row', backgroundColor: 'rgba(30, 27, 75, 0.05)', padding: 4, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(30, 27, 75, 0.05)' }}>
                        <TouchableOpacity
                            onPress={() => setActiveTab('students')}
                            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12, backgroundColor: activeTab === 'students' ? 'white' : 'transparent', shadowColor: activeTab === 'students' ? '#000' : 'transparent', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: activeTab === 'students' ? 2 : 0 }}
                        >
                            <Text style={{ fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, color: activeTab === 'students' ? '#1e1b4b' : '#94a3b8' }}>
                                Élèves ({students.length})
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setActiveTab('subjects')}
                            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12, backgroundColor: activeTab === 'subjects' ? 'white' : 'transparent', shadowColor: activeTab === 'subjects' ? '#000' : 'transparent', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: activeTab === 'subjects' ? 2 : 0 }}
                        >
                            <Text style={{ fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, color: activeTab === 'subjects' ? '#1e1b4b' : '#94a3b8' }}>
                                Matières ({subjects.length})
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setActiveTab('exams')}
                            style={{ flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12, backgroundColor: activeTab === 'exams' ? 'white' : 'transparent', shadowColor: activeTab === 'exams' ? '#000' : 'transparent', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: activeTab === 'exams' ? 2 : 0 }}
                        >
                            <Text style={{ fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, color: activeTab === 'exams' ? '#1e1b4b' : '#94a3b8' }}>
                                Évals ({exams.length})
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 24 }}>
                    {activeTab === 'students' ? (
                        <FlatList
                            data={students}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={renderStudent}
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <View style={{ marginTop: 40, alignItems: 'center' }}>
                                    <Text style={{ color: '#94a3b8', fontSize: 14 }}>Aucun élève inscrit.</Text>
                                </View>
                            }
                            contentContainerStyle={{ paddingBottom: 100 }}
                        />
                    ) : activeTab === 'subjects' ? (
                        <FlatList
                            data={subjects}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={renderSubject}
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <View style={{ marginTop: 40, alignItems: 'center' }}>
                                    <View style={{ backgroundColor: '#f8fafc', width: 96, height: 96, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                        <Text style={{ fontSize: 40, opacity: 0.5 }}>📖</Text>
                                    </View>
                                    <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>Aucune matière</Text>
                                    <Text style={{ color: '#94a3b8', fontSize: 12, marginTop: 4, marginBottom: 32, textAlign: 'center', paddingHorizontal: 40 }}>Ajoutez des matières comme 'Français' ou 'Maths' pour commencer.</Text>
                                    <TouchableOpacity
                                        onPress={() => router.push({ pathname: '/subjects/add', params: { classId } })}
                                        style={{ backgroundColor: '#1e1b4b', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 32, shadowColor: '#1e1b4b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 }}
                                    >
                                        <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 }}>➕ Ajouter une matière</Text>
                                    </TouchableOpacity>
                                </View>
                            }
                            contentContainerStyle={{ paddingBottom: 100 }}
                        />
                    ) : (
                        <FlatList
                            data={exams}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={renderExam}
                            showsVerticalScrollIndicator={false}
                            ListEmptyComponent={
                                <View style={{ marginTop: 40, alignItems: 'center' }}>
                                    <View style={{ backgroundColor: '#f8fafc', width: 96, height: 96, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                        <Text style={{ fontSize: 40, opacity: 0.5 }}>📝</Text>
                                    </View>
                                    <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>Aucune évaluation</Text>
                                    <Text style={{ color: '#94a3b8', fontSize: 12, marginTop: 4, marginBottom: 32, textAlign: 'center', paddingHorizontal: 40 }}>
                                        {subjects.length > 0
                                            ? "Créez vos devoirs et examens pour commencer à saisir les notes."
                                            : "Vous devez d'abord ajouter au moins une matière."}
                                    </Text>
                                    {subjects.length > 0 ? (
                                        <TouchableOpacity
                                            onPress={() => setActiveTab('subjects')}
                                            style={{ backgroundColor: '#f59e0b', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 32, shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 }}
                                        >
                                            <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 }}>Choisir une matière</Text>
                                        </TouchableOpacity>
                                    ) : (
                                        <TouchableOpacity
                                            onPress={() => setActiveTab('subjects')}
                                            style={{ backgroundColor: '#1e1b4b', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 32, shadowColor: '#1e1b4b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 }}
                                        >
                                            <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 }}>➕ Ajouter une matière</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            }
                            contentContainerStyle={{ paddingBottom: 100 }}
                        />
                    )}
                </View>
            </View>
        </View>
    );
}
