import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { Student } from '@/db/schema';

import { ScreenHeader } from '@/components/common';

type RankingItem = {
    student: Student;
    average: number;
    rank: number;
    details: any[];
};

export default function ClassStatsScreen() {
    const { classId } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [loading, setLoading] = useState(true);
    const [rankings, setRankings] = useState<RankingItem[]>([]);
    const [classAverage, setClassAverage] = useState(0);

    const cId = parseInt(classId as string);

    const fetchData = async () => {
        if (!classId) return;
        try {
            setLoading(true);
            const data = await SchoolService.getClassRankings(cId);
            setRankings(data);

            // Calculate class average
            if (data.length > 0) {
                const total = data.reduce((acc, curr) => acc + curr.average, 0);
                setClassAverage(parseFloat((total / data.length).toFixed(2)));
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [classId])
    );

    const renderPodium = () => {
        if (rankings.length < 3) return null;
        const [first, second, third] = rankings;
        return (
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', height: 192, marginBottom: 24, gap: 8 }}>
                {/* 2nd Place */}
                <View style={{ alignItems: 'center' }}>
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>{second.student.name.split(' ')[0]}</Text>
                    <View style={{ backgroundColor: '#818cf8', width: 80, height: 96, borderTopLeftRadius: 8, borderTopRightRadius: 8, alignItems: 'center', justifyContent: 'center', borderTopWidth: 4, borderTopColor: '#d1d5db' }}>
                        <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 24 }}>2</Text>
                        <Text style={{ color: '#1e1b4b', fontWeight: 'bold', fontSize: 12 }}>{second.average}</Text>
                    </View>
                </View>
                {/* 1st Place */}
                <View style={{ alignItems: 'center', zIndex: 10 }}>
                    <Text style={{ color: '#fbbf24', fontWeight: 'bold', fontSize: 14, marginBottom: 4 }}>👑 {first.student.name.split(' ')[0]}</Text>
                    <View style={{ backgroundColor: '#fbbf24', width: 96, height: 128, borderTopLeftRadius: 12, borderTopRightRadius: 12, alignItems: 'center', justifyContent: 'center', shadowColor: '#fbbf24', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 }}>
                        <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 36 }}>1</Text>
                        <Text style={{ color: '#1e1b4b', fontWeight: 'bold', fontSize: 14 }}>{first.average}</Text>
                    </View>
                </View>
                {/* 3rd Place */}
                <View style={{ alignItems: 'center' }}>
                    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 12, marginBottom: 4 }}>{third.student.name.split(' ')[0]}</Text>
                    <View style={{ backgroundColor: '#6366f1', width: 80, height: 64, borderTopLeftRadius: 8, borderTopRightRadius: 8, alignItems: 'center', justifyContent: 'center', borderTopWidth: 4, borderTopColor: '#c2410c' }}>
                        <Text style={{ color: 'white', fontWeight: '900', fontSize: 24 }}>3</Text>
                        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 12 }}>{third.average}</Text>
                    </View>
                </View>
            </View>
        );
    };

    if (loading) return <View style={{ flex: 1, backgroundColor: '#1e1b4b', justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator color="#f59e0b" /></View>;

    return (
        <View style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}>
            <StatusBar style="light" />

            <ScreenHeader
                title="Classement"
                subtitle={`Moyenne de classe: ${classAverage} / 20`}
                breadcrumbs={[{ label: 'Bord', href: '/' }, { label: 'Stats' }]}
            />

            <View style={{ padding: 24 }}>
                {renderPodium()}
            </View>

            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 40, borderTopRightRadius: 40, paddingTop: 32, paddingHorizontal: 24 }}>
                <FlatList
                    data={rankings}
                    keyExtractor={(item) => item.student.id.toString()}
                    contentContainerStyle={{ paddingBottom: 100 }}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                        <TouchableOpacity
                            onPress={() => router.push({ pathname: '/students/bulletin', params: { studentId: item.student.id, classId: cId } })}
                            activeOpacity={0.7}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                padding: 16,
                                marginBottom: 12,
                                borderRadius: 16,
                                borderWidth: 1,
                                backgroundColor: index < 3 ? '#fffbeb' : 'white',
                                borderColor: index < 3 ? '#fef3c7' : '#f1f5f9'
                            }}
                        >
                            <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 16, backgroundColor: index < 3 ? '#f59e0b' : '#e2e8f0' }}>
                                <Text style={{ fontWeight: '900', color: index < 3 ? '#1e1b4b' : '#64748b' }}>{item.rank}</Text>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{ color: '#1e1b4b', fontWeight: 'bold', fontSize: 16 }}>{item.student.name}</Text>
                                <Text style={{ color: '#94a3b8', fontSize: 12 }}>{item.details.length} matières évaluées</Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 20 }}>{item.average}</Text>
                                <Text style={{ color: '#94a3b8', fontSize: 9, textTransform: 'uppercase' }}>Moyenne</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    ListEmptyComponent={
                        <View style={{ marginTop: 40, alignItems: 'center' }}>
                            <Text style={{ color: '#94a3b8' }}>Aucune note disponible.</Text>
                        </View>
                    }
                />
            </View>
        </View>
    );
}
