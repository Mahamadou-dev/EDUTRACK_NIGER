import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { Teacher } from '@/db/schema';

export default function AdminDashboard() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [stats, setStats] = useState({ totalTeachers: 0, totalClasses: 0, totalStudents: 0 });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const loadData = async () => {
        try {
            setLoading(true);
            // Get all teachers
            const allTeachers = await SchoolService.getAllTeachers();
            setTeachers(allTeachers);

            // Calculate global stats
            let totalClasses = 0;
            let totalStudents = 0;

            for (const teacher of allTeachers) {
                const teacherStats = await SchoolService.getGlobalStats(teacher.id!);
                totalClasses += teacherStats.totalClasses;
                totalStudents += teacherStats.totalStudents;
            }

            setStats({
                totalTeachers: allTeachers.length,
                totalClasses,
                totalStudents
            });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const filteredTeachers = teachers.filter(t =>
        t.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.phone.includes(searchQuery)
    );

    return (
        <View
            style={{ flex: 1, backgroundColor: '#0f172a', paddingTop: insets.top }}
        >
            <StatusBar style="light" />
            <View style={{ flex: 1, padding: 24, paddingTop: 32 }}>

                {/* Header */}
                <View style={{ marginBottom: 32 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <View>
                            <Text style={{ color: '#f59e0b', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 }}>Panneau Admin</Text>
                            <Text style={{ color: 'white', fontSize: 32, fontWeight: '900', letterSpacing: -1.5 }}>EduTrack Niger</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => router.replace('/auth/login')}
                            style={{ backgroundColor: 'rgba(244, 63, 94, 0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(244, 63, 94, 0.3)' }}
                        >
                            <Text style={{ color: '#fb7185', fontSize: 12, fontWeight: 'bold' }}>Déconnexion</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Stats Cards */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 }}>
                    <StatCard label="Enseignants" value={stats.totalTeachers.toString()} icon="👨‍🏫" color="rgba(99, 102, 241, 0.2)" />
                    <StatCard label="Classes" value={stats.totalClasses.toString()} icon="📚" color="rgba(245, 158, 11, 0.2)" />
                    <StatCard label="Élèves" value={stats.totalStudents.toString()} icon="👥" color="rgba(16, 185, 129, 0.2)" />
                </View>

                {/* Search */}
                <View style={{ marginBottom: 16 }}>
                    <TextInput
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold' }}
                        placeholder="Rechercher un enseignant..."
                        placeholderTextColor="#64748b"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Teachers List */}
                <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>Liste des Enseignants</Text>
                <FlatList
                    data={filteredTeachers}
                    keyExtractor={(item) => item.id!.toString()}
                    renderItem={({ item }) => (
                        <TeacherCard teacher={item} onPress={() => router.push({ pathname: '/admin/teacher', params: { teacherId: item.id } })} />
                    )}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={{ alignItems: 'center', marginTop: 40 }}>
                            <Text style={{ color: '#64748b' }}>Aucun enseignant trouvé.</Text>
                        </View>
                    }
                />
            </View>
        </View>
    );
}

const StatCard = ({ label, value, icon, color }: any) => (
    <View style={{ flex: 1, marginHorizontal: 4, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', backgroundColor: color }}>
        <Text style={{ fontSize: 24, marginBottom: 4 }}>{icon}</Text>
        <Text style={{ color: 'white', fontSize: 24, fontWeight: '900' }}>{value}</Text>
        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
    </View>
);

const TeacherCard = ({ teacher, onPress }: { teacher: Teacher, onPress: () => void }) => (
    <TouchableOpacity
        onPress={onPress}
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', padding: 20, borderRadius: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
    >
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <View style={{ width: 48, height: 48, backgroundColor: '#f59e0b', borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>
                <Text style={{ color: '#0f172a', fontSize: 20, fontWeight: '900' }}>{teacher.fullName.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>{teacher.fullName}</Text>
                <Text style={{ color: '#94a3b8', fontSize: 12 }}>{teacher.phone}</Text>
                <Text style={{ color: '#a5b4fc', fontSize: 12, marginTop: 4 }}>{teacher.establishmentName}</Text>
            </View>
        </View>
        <Text style={{ color: '#f59e0b', fontWeight: 'bold' }}>→</Text>
    </TouchableOpacity>
);
