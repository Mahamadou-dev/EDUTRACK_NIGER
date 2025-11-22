import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';
import { Student } from '@/db/schema';

export default function GradeEntryScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const classId = parseInt(params.classId as string);
    const subjectId = parseInt(params.subjectId as string);
    const trimester = parseInt(params.trimester as string);

    const [students, setStudents] = useState<Student[]>([]);
    const [grades, setGrades] = useState<Record<number, string>>({}); // studentId -> grade string

    useEffect(() => {
        const loadStudents = async () => {
            const data = await SchoolService.getStudentsByClass(classId);
            setStudents(data);
        };
        loadStudents();
    }, [classId]);

    const handleGradeChange = (studentId: number, value: string) => {
        // Allow only numbers and one decimal point
        if (/^\d*\.?\d*$/.test(value)) {
            // Cap at 20
            if (parseFloat(value) > 20) return;
            setGrades(prev => ({ ...prev, [studentId]: value }));
        }
    };

    const handleSave = async () => {
        const entries = Object.entries(grades);
        if (entries.length === 0) {
            Alert.alert("Info", "Aucune note saisie.");
            return;
        }

        try {
            // In a real app, use a transaction. Here we loop (MVP).
            for (const [studentIdStr, value] of entries) {
                if (!value) continue;
                await SchoolService.addGrade({
                    studentId: parseInt(studentIdStr),
                    subjectId,
                    trimester,
                    value: parseFloat(value),
                    type: 'EXAM', // Defaulting to Exam for MVP simplicity
                    date: new Date().toISOString()
                });
            }
            Alert.alert("Succès", "Notes enregistrées !");
            router.back();
        } catch (error) {
            Alert.alert("Erreur", "Échec de l'enregistrement.");
            console.error(error);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <View className="flex-1 bg-white">
                <View className="p-4 bg-gray-50 border-b border-gray-200">
                    <Text className="text-lg font-bold text-gray-800">Saisie des Notes</Text>
                    <Text className="text-gray-500 text-sm">Trimestre {trimester} • Note sur 20</Text>
                </View>

                <FlatList
                    data={students}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={{ padding: 16 }}
                    renderItem={({ item }) => (
                        <View className="flex-row items-center justify-between mb-4 border-b border-gray-100 pb-4">
                            <View className="flex-1">
                                <Text className="text-lg font-medium text-gray-800">{item.name}</Text>
                                <Text className="text-gray-400 text-xs">Matricule: {item.id}</Text>
                            </View>

                            <TextInput
                                className="w-20 h-12 bg-gray-50 border border-gray-300 rounded-lg text-center text-lg font-bold text-gray-900"
                                keyboardType="numeric"
                                placeholder="--"
                                maxLength={4}
                                value={grades[item.id] || ''}
                                onChangeText={(text) => handleGradeChange(item.id, text)}
                            />
                        </View>
                    )}
                />

                <View className="p-4 border-t border-gray-200">
                    <TouchableOpacity
                        className="bg-blue-600 py-4 rounded-xl items-center"
                        onPress={handleSave}
                    >
                        <Text className="text-white font-bold text-lg">Enregistrer</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}
