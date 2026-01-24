import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { useSchoolStore } from '@/store/useSchoolStore';
import { Class } from '@/db/schema';
import { ScreenHeader } from '@/components/common';

export default function GradingDashboard() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacher } = useSchoolStore();
    const [classes, setClasses] = useState<(Class & { studentCount: number })[]>([]);
    const [loading, setLoading] = useState(true);

    const loadClasses = async () => {
        if (!teacher) return;
        try {
            setLoading(true);
            const data = await SchoolService.getClasses(teacher.id!);
            setClasses(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadClasses();
        }, [])
    );

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title="Saisir des Notes"
                subtitle="Sélectionnez une classe pour évaluer"
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Notes' }
                ]}
            />

            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}>
                <View style={{ padding: 24 }}>
                    <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16 }}>Sélectionnez une classe</Text>

                    <FlatList
                        data={classes}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => router.push({ pathname: '/classes/[id]', params: { id: item.id } })}
                                activeOpacity={0.7}
                                style={{ backgroundColor: 'white', borderWidth: 1, borderColor: '#f1f5f9', padding: 24, borderRadius: 32, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ width: 56, height: 56, backgroundColor: '#eef2ff', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 20 }}>
                                        <Text style={{ color: '#1e1b4b', fontSize: 20, fontWeight: '900' }}>{item.name.charAt(0)}</Text>
                                    </View>
                                    <View>
                                        <Text style={{ color: '#1e1b4b', fontSize: 20, fontWeight: '900', letterSpacing: -0.5 }}>{item.name}</Text>
                                        <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>
                                            {item.level} • {item.studentCount} Élèves
                                        </Text>
                                    </View>
                                </View>
                                <View style={{ width: 40, height: 40, backgroundColor: '#f59e0b', borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}>
                                    <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold' }}>→</Text>
                                </View>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                            <View style={{ alignItems: 'center', marginTop: 40 }}>
                                <View style={{ backgroundColor: '#f8fafc', width: 80, height: 80, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                    <Text style={{ fontSize: 40, opacity: 0.3 }}>📂</Text>
                                </View>
                                <Text style={{ color: '#1e1b4b', fontWeight: '900', letterSpacing: -0.5 }}>Aucune classe</Text>
                                <Text style={{ color: '#94a3b8', fontSize: 12, marginTop: 4, textAlign: 'center' }}>Créez d'abord une classe.</Text>
                            </View>
                        }
                        contentContainerStyle={{ paddingBottom: 100 }}
                    />
                </View>
            </View>
        </View>
    );
}
