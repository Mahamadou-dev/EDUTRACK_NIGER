import React, { useState, useCallback } from 'react';
import { View, FlatList, Text, StatusBar, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';
import { useSchoolStore } from '@/store/useSchoolStore';
import { Class } from '@/db/schema';
import { ClassCard } from '@/components/features/classes/ClassCard';
import { ScreenHeader } from '@/components/common';

export default function ClassListScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacher } = useSchoolStore();
    const [classes, setClasses] = useState<Class[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchClasses = async () => {
        if (!teacher) return;
        try {
            const data = await SchoolService.getClasses(teacher.id);
            setClasses(data);
        } catch (error) {
            console.error("Failed to fetch classes", error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchClasses();
        }, [])
    );

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar barStyle="light-content" />

            {/* Modern Header */}
            <ScreenHeader
                title="Mes Classes"
                subtitle="Gestion des niveaux d'enseignement"
                breadcrumbs={[{ label: 'Tableau de Bord', href: '/' }, { label: 'Classes' }]}
                rightAction={{
                    icon: '+',
                    onPress: () => router.push('/classes/add')
                }}
            />

            {/* List */}
            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16, padding: 24 }}>
                {loading ? (
                    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}>
                        <ActivityIndicator color="#1e1b4b" />
                    </KeyboardAvoidingView>
                ) : classes.length === 0 ? (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 80 }}>
                        <View style={{ backgroundColor: '#eef2ff', width: 80, height: 80, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                            <Text style={{ fontSize: 40, color: '#c7d2fe' }}>📂</Text>
                        </View>
                        <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>Aucune classe</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 20 }}>Commencez par créer votre première classe pour gérer vos élèves.</Text>
                    </View>
                ) : (
                    <FlatList
                        data={classes}
                        showsVerticalScrollIndicator={false}
                        keyExtractor={(item: Class) => item.id.toString()}
                        renderItem={({ item }: { item: Class }) => (
                            <ClassCard
                                name={item.name || ''}
                                year={item.year || ''}
                                level={item.level || ''}
                                studentCount={(item as any).studentCount || 0}
                                onPress={() => router.push(`/classes/${item.id}`)}
                            />
                        )}
                        contentContainerStyle={{ paddingBottom: 100 }}
                    />
                )}
            </View>
        </View>
    );
}
