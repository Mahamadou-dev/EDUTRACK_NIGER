import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { Teacher, Class, Student } from '@/db/schema';

export default function AdminTeacherDetail() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacherId } = useLocalSearchParams();
    const [teacher, setTeacher] = useState<Teacher | null>(null);
    const [classes, setClasses] = useState<Class[]>([]);
    const [stats, setStats] = useState({ totalClasses: 0, totalStudents: 0 });
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        if (!teacherId) return;
        try {
            setLoading(true);
            const tId = parseInt(teacherId as string);

            // Get teacher info
            const allTeachers = await SchoolService.getAllTeachers();
            const foundTeacher = allTeachers.find(t => t.id === tId);
            setTeacher(foundTeacher || null);

            // Get classes
            const teacherClasses = await SchoolService.getClasses(tId);
            setClasses(teacherClasses);

            // Get stats
            const teacherStats = await SchoolService.getGlobalStats(tId);
            setStats(teacherStats);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [teacherId])
    );

    if (!teacher) {
        return (
            <View
                style={{ flex: 1, backgroundColor: '#0f172a', alignItems: 'center', justifyContent: 'center', paddingTop: insets.top }}
            >
                <Text style={{ color: 'white' }}>Chargement...</Text>
            </View>
        );
    }

    return (
        <View
            style={{ flex: 1, backgroundColor: '#0f172a', paddingTop: insets.top }}
        >
            <StatusBar style="light" />
            <ScrollView style={{ flex: 1, paddingHorizontal: 24, paddingTop: 24 }}>

                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}
                    >
                        <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>← Retour</Text>
                    </TouchableOpacity>
                    <Text style={{ color: '#f59e0b', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' }}>Détails Enseignant</Text>
                    <View style={{ width: 64 }} />
                </View>

                {/* Teacher Info Card */}
                <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 24, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', marginBottom: 24 }}>
                    <View style={{ width: 80, height: 80, backgroundColor: '#f59e0b', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                        <Text style={{ color: '#0f172a', fontSize: 40, fontWeight: '900' }}>{teacher.fullName.charAt(0)}</Text>
                    </View>
                    <Text style={{ color: 'white', fontSize: 24, fontWeight: '900', marginBottom: 8 }}>{teacher.fullName}</Text>
                    <Text style={{ color: '#94a3b8', fontSize: 14, marginBottom: 16 }}>{teacher.phone}</Text>

                    <View style={{ height: 1, backgroundColor: 'rgba(255, 255, 255, 0.1)', width: '100%', marginVertical: 16 }} />

                    <InfoRow label="Ville" value={teacher.city} />
                    <InfoRow label="Commune" value={teacher.commune || '-'} />
                    <InfoRow label="Établissement" value={teacher.establishmentName} />
                    <InfoRow label="Type" value={teacher.establishmentType} />
                </View>

                {/* Stats */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 }}>
                    <View style={{ flex: 1, marginRight: 8, backgroundColor: 'rgba(99, 102, 241, 0.2)', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(99, 102, 241, 0.3)' }}>
                        <Text style={{ color: 'white', fontSize: 32, fontWeight: '900' }}>{stats.totalClasses}</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' }}>Classes</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 8, backgroundColor: 'rgba(16, 185, 129, 0.2)', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)' }}>
                        <Text style={{ color: 'white', fontSize: 32, fontWeight: '900' }}>{stats.totalStudents}</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' }}>Élèves</Text>
                    </View>
                </View>

                {/* Classes List */}
                <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>Classes</Text>
                {classes.map(cls => (
                    <View key={cls.id} style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', padding: 16, borderRadius: 16, marginBottom: 12 }}>
                        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>{cls.name}</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 12 }}>{cls.level} • {cls.year}</Text>
                    </View>
                ))}

                {classes.length === 0 && (
                    <Text style={{ color: '#64748b', textAlign: 'center', marginTop: 16 }}>Aucune classe créée</Text>
                )}

            </ScrollView>
        </View>
    );
}

const InfoRow = ({ label, value }: { label: string, value?: string }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ color: '#94a3b8', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 14 }}>{value}</Text>
    </View>
);
