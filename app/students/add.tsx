import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { ScreenHeader } from '@/components/common';

export default function AddStudentScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { classId } = useLocalSearchParams();

    const [name, setName] = useState('');
    const [gender, setGender] = useState('M');
    const [parentContact, setParentContact] = useState('');

    const handleSave = async () => {
        if (!name.trim()) return Alert.alert("Erreur", "Le nom de l'élève est requis.");
        if (!classId) return Alert.alert("Erreur", "Classe non identifiée.");

        try {
            await SchoolService.addStudent({
                name,
                gender,
                parentContact,
                classId: parseInt(classId as string),
                dob: new Date().toISOString(),
            });
            Alert.alert("Succès", "Élève inscrit avec succès.");
            router.back();
        } catch (error) {
            Alert.alert("Erreur", "Impossible d'ajouter l'élève.");
            console.error(error);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title="Nouvelle Inscription"
                subtitle="Ajoutez un élève à la classe"
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Classes', href: '/classes' },
                    { label: 'Inscription' }
                ]}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}
            >
                <View style={{ flex: 1, padding: 32 }}>
                    <ScrollView showsVerticalScrollIndicator={false}>

                        <View style={{ marginBottom: 32 }}>
                            <Text style={{ color: '#1e1b4b', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 12 }}>Nom complet de l'Élève</Text>
                            <TextInput
                                style={{ backgroundColor: 'white', borderWidth: 2, borderColor: '#f8fafc', borderRadius: 24, padding: 20, color: '#1e1b4b', fontWeight: 'bold', fontSize: 16 }}
                                placeholder="Ex: Mariam Moussa"
                                placeholderTextColor="#CBD5E1"
                                value={name}
                                onChangeText={setName}
                            />
                        </View>

                        <View style={{ marginBottom: 32 }}>
                            <Text style={{ color: '#1e1b4b', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 12 }}>Genre</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16 }}>
                                <TouchableOpacity
                                    onPress={() => setGender('M')}
                                    activeOpacity={0.7}
                                    style={{ flex: 1, paddingVertical: 16, borderRadius: 20, alignItems: 'center', borderWidth: 2, backgroundColor: gender === 'M' ? '#eff6ff' : 'white', borderColor: gender === 'M' ? '#3b82f6' : '#f1f5f9' }}
                                >
                                    <Text style={{ fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, color: gender === 'M' ? '#1e3a8a' : '#cbd5e1' }}>Garçon</Text>
                                    {gender === 'M' && <View style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, backgroundColor: '#3b82f6', borderRadius: 4 }} />}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => setGender('F')}
                                    activeOpacity={0.7}
                                    style={{ flex: 1, paddingVertical: 16, borderRadius: 20, alignItems: 'center', borderWidth: 2, backgroundColor: gender === 'F' ? '#fff1f2' : 'white', borderColor: gender === 'F' ? '#f43f5e' : '#f1f5f9' }}
                                >
                                    <Text style={{ fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1.5, color: gender === 'F' ? '#881337' : '#cbd5e1' }}>Fille</Text>
                                    {gender === 'F' && <View style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, backgroundColor: '#f43f5e', borderRadius: 4 }} />}
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={{ marginBottom: 48 }}>
                            <Text style={{ color: '#1e1b4b', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 12 }}>Contact Parent (Optionnel)</Text>
                            <TextInput
                                style={{ backgroundColor: 'white', borderWidth: 2, borderColor: '#f8fafc', borderRadius: 24, padding: 20, color: '#1e1b4b', fontWeight: 'bold', fontSize: 16 }}
                                placeholder="Ex: 96 00 00 00"
                                placeholderTextColor="#CBD5E1"
                                keyboardType="phone-pad"
                                value={parentContact}
                                onChangeText={setParentContact}
                            />
                        </View>

                        <TouchableOpacity
                            activeOpacity={0.9}
                            style={{ backgroundColor: '#1e1b4b', paddingVertical: 24, borderRadius: 32, alignItems: 'center', shadowColor: '#1e1b4b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 15 }}
                            onPress={handleSave}
                        >
                            <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 3 }}>Inscrire l'Élève</Text>
                        </TouchableOpacity>

                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}
