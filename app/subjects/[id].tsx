import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { Exam, Subject } from '@/db/schema';
import { ScreenHeader } from '@/components/common';

export default function SubjectDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [subject, setSubject] = useState<Subject | undefined>(undefined);
    const [exams, setExams] = useState<Exam[]>([]);

    const subjectId = parseInt(id as string);

    const fetchData = async () => {
        if (!id) return;
        try {
            // we need getSubjectById - adding to service logic mentally or will add if missing
            // For now assuming we can get exams. We might need to fetch subject details too.
            // Let's assume passed via params or fetch. 
            // Since SchoolService.getSubjectsByClass returns array, we need getSubjectById.
            // For now, I'll fetch exams.
            const examData = await SchoolService.getExamsBySubject(subjectId);
            setExams(examData);
        } catch (error) {
            console.error(error);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [id])
    );

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title="Évaluations"
                subtitle="Gestion des examens & notes"
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Classes', href: '/classes' },
                    { label: 'Matière' }
                ]}
                rightAction={{
                    icon: '+',
                    onPress: () => router.push({ pathname: '/exams/add', params: { subjectId } })
                }}
            />

            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}>
                <View style={{ paddingHorizontal: 24, paddingTop: 32 }}>

                    <FlatList
                        data={exams}
                        keyExtractor={(item) => item.id.toString()}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => router.push({ pathname: '/grades/entry', params: { examId: item.id } })}
                                activeOpacity={0.7}
                                style={{ backgroundColor: 'white', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                            >
                                <View style={{ flex: 1, marginRight: 16 }}>
                                    <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>{item.name}</Text>
                                    <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 }}>{item.type} • {new Date(item.date).toLocaleDateString()}</Text>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <View style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)', marginBottom: 8 }}>
                                        <Text style={{ color: '#d97706', fontSize: 10, fontWeight: '900' }}>Coef. {item.coefficient}</Text>
                                    </View>
                                    <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' }}>/ {item.maxScore}</Text>
                                </View>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                            <View style={{ marginTop: 40, alignItems: 'center' }}>
                                <View style={{ backgroundColor: '#f8fafc', width: 80, height: 80, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                    <Text style={{ fontSize: 40, opacity: 0.3 }}>📝</Text>
                                </View>
                                <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 16 }}>Aucun examen</Text>
                                <Text style={{ color: '#94a3b8', fontSize: 12, marginTop: 4, textAlign: 'center' }}>Créez votre première évaluation.</Text>
                            </View>
                        }
                    />
                </View>
            </View>
        </View>
    );
}
