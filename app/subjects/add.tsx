import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { ScreenHeader } from '@/components/common';

export default function AddSubjectScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { classId } = useLocalSearchParams();

    const [name, setName] = useState('');
    const [coefficient, setCoefficient] = useState('1');

    const handleSave = async () => {
        if (!name.trim()) return Alert.alert("Erreur", "Le nom de la matière est requis.");
        if (!classId) return Alert.alert("Erreur", "Classe non identifiée.");

        try {
            await SchoolService.addSubject({
                name,
                coefficient: parseInt(coefficient) || 1,
                classId: parseInt(classId as string),
            });
            Alert.alert("Succès", "Matière ajoutée avec succès.");
            router.back();
        } catch (error) {
            Alert.alert("Erreur", "Impossible d'ajouter la matière.");
            console.error(error);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title="Nouvelle Matière"
                subtitle="Configurez une discipline"
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Classes', href: '/classes' },
                    { label: 'Matière' }
                ]}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}
            >
                <ScrollView style={{ flex: 1, padding: 32 }} showsVerticalScrollIndicator={false}>
                    <View style={{ gap: 24 }}>
                        <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, gap: 24 }}>
                            <View>
                                <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, marginLeft: 4 }}>Nom de la matière</Text>
                                <TextInput
                                    style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', fontWeight: '900', fontSize: 16, color: '#1e1b4b' }}
                                    placeholder="Ex: Français"
                                    placeholderTextColor="#cbd5e1"
                                    value={name}
                                    onChangeText={setName}
                                    autoFocus
                                />
                            </View>

                            <View>
                                <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, marginLeft: 4 }}>Coefficient</Text>
                                <TextInput
                                    style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', fontWeight: '900', fontSize: 16, color: '#1e1b4b', textAlign: 'center' }}
                                    keyboardType="numeric"
                                    value={coefficient}
                                    onChangeText={setCoefficient}
                                />
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={{ backgroundColor: '#1e1b4b', marginTop: 40, paddingVertical: 20, borderRadius: 32, alignItems: 'center', shadowColor: '#1e1b4b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 }}
                        onPress={handleSave}
                        activeOpacity={0.9}
                    >
                        <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 3 }}>Ajouter la matière</Text>
                    </TouchableOpacity>
                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
