import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { useSchoolStore } from '@/store/useSchoolStore';
import { ScreenHeader } from '@/components/common';

export default function AddClassScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacher } = useSchoolStore();
    const [name, setName] = useState('');
    const [year, setYear] = useState('2024-2025');
    const [level, setLevel] = useState(teacher?.establishmentType || 'Collège');

    const handleSave = async () => {
        if (!teacher) return;

        if (!name.trim()) {
            Alert.alert("Erreur", "Le nom de la classe est requis.");
            return;
        }

        try {
            await SchoolService.addClass({
                name,
                year,
                level,
                teacherId: teacher.id
            });
            router.back();
        } catch (error) {
            Alert.alert("Erreur", "Impossible de créer la classe.");
            console.error(error);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title="Nouvelle Classe"
                subtitle="Configurez une salle de travail"
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Classes', href: '/classes' },
                    { label: 'Ajouter' }
                ]}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}
            >
                <ScrollView style={{ flex: 1, padding: 32 }} showsVerticalScrollIndicator={false}>
                    <View style={{ gap: 24 }}>
                        <View>
                            <Text style={{ color: 'rgba(30, 27, 75, 0.4)', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 8 }}>Informations Générales</Text>
                            <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, gap: 24 }}>
                                <View>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, marginLeft: 4 }}>
                                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5 }}>Nom de la classe</Text>
                                        <View style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
                                            <Text style={{ color: '#d97706', fontSize: 10, fontWeight: '900', textTransform: 'uppercase' }}>{level}</Text>
                                        </View>
                                    </View>
                                    <TextInput
                                        style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', fontWeight: '900', fontSize: 16, color: '#1e1b4b' }}
                                        placeholder="Ex: 6ème A"
                                        placeholderTextColor="#cbd5e1"
                                        value={name}
                                        onChangeText={setName}
                                        autoFocus
                                    />
                                </View>

                                <View>
                                    <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, marginLeft: 4 }}>Année Scolaire</Text>
                                    <TextInput
                                        style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', fontWeight: '900', fontSize: 16, color: '#1e1b4b' }}
                                        value={year}
                                        onChangeText={setYear}
                                    />
                                </View>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={{ backgroundColor: '#1e1b4b', marginTop: 40, paddingVertical: 20, borderRadius: 32, alignItems: 'center', shadowColor: '#1e1b4b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 }}
                        onPress={handleSave}
                        activeOpacity={0.9}
                    >
                        <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 3 }}>Enregistrer la classe</Text>
                    </TouchableOpacity>
                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
