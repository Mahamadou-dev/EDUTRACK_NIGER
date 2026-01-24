import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { ScreenHeader } from '@/components/common';

export default function AddExamScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { subjectId } = useLocalSearchParams();

    const [name, setName] = useState('');
    const [type, setType] = useState('DEVOIR');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [coefficient, setCoefficient] = useState('1');
    const [maxScore, setMaxScore] = useState('20');

    const handleSave = async () => {
        if (!name.trim()) return Alert.alert("Erreur", "Le nom de l'examen est requis.");

        const sId = parseInt(subjectId as string);
        if (!subjectId || isNaN(sId)) {
            Alert.alert("Erreur", "Matière non identifiée ou invalide.");
            console.error("Invalid subjectId:", subjectId);
            return;
        }

        try {
            const examData = {
                subjectId: sId,
                name,
                type,
                date,
                coefficient: parseInt(coefficient) || 1,
                maxScore: parseInt(maxScore) || 20
            };

            console.log("Creating exam with data:", examData);

            await SchoolService.addExam(examData);
            Alert.alert("Succès", "Examen créé avec succès.");
            router.back();
        } catch (error: any) {
            Alert.alert("Erreur", "Impossible de créer l'examen: " + (error.message || "Erreur inconnue"));
            console.error("Exam creation error detail:", error);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title="Nouvel Examen"
                subtitle="Configurez une évaluation"
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Classes', href: '/classes' },
                    { label: 'Ajouter' }
                ]}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}
            >
                <ScrollView style={{ flex: 1, padding: 32 }} showsVerticalScrollIndicator={false}>
                    <View style={{ gap: 24 }}>
                        <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, gap: 24 }}>
                            <View>
                                <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, marginLeft: 4 }}>Nom de l'évaluation</Text>
                                <TextInput
                                    style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', fontWeight: '900', fontSize: 16, color: '#1e1b4b' }}
                                    placeholder="Ex: Devoir n°1"
                                    placeholderTextColor="#cbd5e1"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>

                            <View>
                                <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 4 }}>Type de Note</Text>
                                <View style={{ flexDirection: 'row', gap: 8 }}>
                                    {['DEVOIR', 'COMPO', 'ORAL'].map((t) => (
                                        <TouchableOpacity
                                            key={t}
                                            onPress={() => setType(t)}
                                            activeOpacity={0.7}
                                            style={{ flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center', borderWidth: 2, backgroundColor: type === t ? '#f59e0b' : 'white', borderColor: type === t ? '#f59e0b' : '#f1f5f9' }}
                                        >
                                            <Text style={{ fontSize: 10, fontWeight: '900', letterSpacing: 1.5, color: type === t ? 'white' : '#94a3b8' }}>{t}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 16 }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, marginLeft: 4 }}>Coef.</Text>
                                    <TextInput
                                        style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', fontWeight: '900', fontSize: 16, color: '#1e1b4b', textAlign: 'center' }}
                                        keyboardType="numeric"
                                        value={coefficient}
                                        onChangeText={setCoefficient}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, marginLeft: 4 }}>Note Max</Text>
                                    <TextInput
                                        style={{ backgroundColor: '#f8fafc', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#f1f5f9', fontWeight: '900', fontSize: 16, color: '#1e1b4b', textAlign: 'center' }}
                                        keyboardType="numeric"
                                        value={maxScore}
                                        onChangeText={setMaxScore}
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
                        <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 3 }}>Créer l'Examen</Text>
                    </TouchableOpacity>
                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
