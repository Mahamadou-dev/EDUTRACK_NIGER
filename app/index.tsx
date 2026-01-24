import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StatusBar, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Redirect, useFocusEffect } from 'expo-router';
import { useSchoolStore } from '@/store/useSchoolStore';
import { SchoolService } from '@/services/SchoolService';

export default function Dashboard() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacher, isAuthenticated } = useSchoolStore();
    const [stats, setStats] = useState({ totalClasses: 0, totalStudents: 0 });

    useFocusEffect(
        useCallback(() => {
            if (teacher) {
                loadStats();
            }
        }, [teacher])
    );

    const loadStats = async () => {
        if (!teacher) return;
        try {
            const data = await SchoolService.getGlobalStats(teacher.id!);
            setStats(data);
        } catch (e) {
            console.error(e);
        }
    };

    // 1. Auth Guard
    if (!isAuthenticated || !teacher) {
        return <Redirect href="/auth/signup" />;
    }

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar barStyle="light-content" />
            <ScrollView style={{ flex: 1, backgroundColor: '#fdfcfb' }} showsVerticalScrollIndicator={false}>

                {/* Header Section */}
                <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 64, backgroundColor: '#1e1b4b', borderBottomLeftRadius: 64, borderBottomRightRadius: 64, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 15 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
                        <View>
                            <Text style={{ color: '#f59e0b', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 4 }}>Tableau de Bord</Text>
                            <Text style={{ color: 'white', fontSize: 30, fontWeight: '900', letterSpacing: -1.5 }}>{teacher.fullName}</Text>
                            <Text style={{ color: 'rgba(165, 180, 252, 0.6)', fontSize: 12, fontWeight: 'bold', marginTop: 4 }}>{teacher.phone}</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => router.push('/settings')}
                            style={{ width: 48, height: 48, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}
                        >
                            <Text style={{ color: 'white', fontSize: 20 }}>⚙️</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 20, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{ width: 48, height: 48, backgroundColor: '#f59e0b', borderRadius: 16, alignItems: 'center', justifyContent: 'center', shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}>
                            <Text style={{ fontSize: 24 }}>🏫</Text>
                        </View>
                        <View style={{ marginLeft: 20, flex: 1 }}>
                            <Text style={{ color: 'white', fontWeight: '900', fontSize: 18, letterSpacing: -0.5, lineHeight: 20 }}>{teacher.establishmentName}</Text>
                            <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 }}>{teacher.establishmentType} • {teacher.city}</Text>
                        </View>
                    </View>
                </View>

                {/* Quick Stats Grid */}
                <View style={{ paddingHorizontal: 24, marginTop: -32 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                        <QuickStat
                            label="Mes Classes"
                            value={stats.totalClasses.toString()}
                            icon="📚"
                            color="bg-white"
                            onPress={() => router.push('/classes')}
                        />
                        <QuickStat
                            label="Élèves Total"
                            value={stats.totalStudents.toString()}
                            icon="👥"
                            color="bg-amber-50"
                            onPress={() => router.push('/students')}
                        />
                    </View>
                </View>

                {/* Main Actions */}
                <View style={{ paddingHorizontal: 24, marginTop: 24, marginBottom: 24 }}>
                    <Text style={{ color: '#1e1b4b', fontSize: 18, fontWeight: '900', letterSpacing: -0.5, marginBottom: 16 }}>Gestion Rapide</Text>
                    <View style={{ gap: 16 }}>
                        <LargeAction
                            title="Ajouter une Classe"
                            subtitle="Créez une nouvelle salle de classe"
                            icon="qb"
                            color="bg-[#1e1b4b]"
                            onPress={() => router.push('/classes/add')}
                        />
                        <LargeAction
                            title="Saisir des Notes"
                            subtitle="Examens & Devoirs"
                            icon="✏️"
                            color="bg-amber-500"
                            onPress={() => router.push('/grades')}
                        />
                    </View>
                </View>

                {/* Teacher Insight */}
                <View style={{ paddingHorizontal: 24, marginBottom: 48 }}>
                    <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}>
                        <Text style={{ color: '#1e1b4b', fontWeight: 'bold', letterSpacing: -0.3, marginBottom: 8 }}>Bienvenue sur votre nouveau tableau de bord !</Text>
                        <Text style={{ color: '#94a3b8', fontSize: 12, lineHeight: 20 }}>
                            Commencez par ajouter votre première classe pour inscrire vos élèves.
                        </Text>
                    </View>
                </View>

            </ScrollView>
        </View>
    );
}

// Reusing the components from before, simplified
interface QuickStatProps {
    label: string;
    value: string;
    icon: string;
    color: string;
    onPress?: () => void;
}
const QuickStat = ({ label, value, icon, color, onPress }: QuickStatProps) => (
    <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={{ width: '48%', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', backgroundColor: color === 'bg-white' ? 'white' : '#fffbeb', alignItems: 'center', justifyContent: 'center', shadowColor: '#1e1b4b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 }}
    >
        <View style={{ width: 48, height: 48, backgroundColor: '#f8fafc', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
            <Text style={{ fontSize: 24 }}>{icon}</Text>
        </View>
        <Text style={{ color: '#1e1b4b', fontSize: 30, fontWeight: '900', letterSpacing: -1 }}>{value}</Text>
        <Text style={{ color: '#94a3b8', fontSize: 8, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4, textAlign: 'center' }}>{label}</Text>
    </TouchableOpacity>
);

interface LargeActionProps {
    title: string;
    subtitle: string;
    icon: string;
    color: string;
    onPress: () => void;
}
const LargeAction = ({ title, subtitle, icon, color, onPress }: LargeActionProps) => (
    <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        style={{ flexDirection: 'row', alignItems: 'center', padding: 24, borderRadius: 32, marginBottom: 16, backgroundColor: color === 'bg-[#1e1b4b]' ? '#1e1b4b' : '#f59e0b', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 }}
    >
        <View style={{ width: 48, height: 48, backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 24, color: 'white' }}>
                {icon === 'qb' ? '✚' : icon}
            </Text>
        </View>
        <View style={{ marginLeft: 24, flex: 1 }}>
            <Text style={{ color: 'white', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>{title}</Text>
            <Text style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: 12 }}>{subtitle}</Text>
        </View>
    </TouchableOpacity>
);
