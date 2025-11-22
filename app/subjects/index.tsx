import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';
import { Subject } from '@/db/schema';

export default function SubjectListScreen() {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [name, setName] = useState('');
    const [coefficient, setCoefficient] = useState('1');

    const fetchSubjects = async () => {
        const data = await SchoolService.getSubjects();
        setSubjects(data);
    };

    useFocusEffect(useCallback(() => { fetchSubjects(); }, []));

    const handleAddSubject = async () => {
        if (!name.trim()) return Alert.alert("Erreur", "Le nom de la matière est requis.");
        const coef = parseInt(coefficient);
        if (isNaN(coef) || coef < 1) return Alert.alert("Erreur", "Coefficient invalide.");

        try {
            await SchoolService.addSubject({ name, coefficient: coef });
            setName(''); setCoefficient('1');
            fetchSubjects();
        } catch (error) {
            Alert.alert("Erreur", "Impossible d'ajouter la matière.");
        }
    };

    return (
        <View className="flex-1 bg-gray-50 p-4">
            <Text className="text-2xl font-bold text-gray-800 mb-4">Matières</Text>

            <View className="bg-white p-4 rounded-xl shadow-sm mb-6">
                <Text className="font-bold text-gray-700 mb-2">Ajouter une matière</Text>
                <View className="flex-row space-x-2 mb-2">
                    <TextInput
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-3"
                        placeholder="Nom (ex: Maths)"
                        value={name}
                        onChangeText={setName}
                    />
                    <TextInput
                        className="w-20 bg-gray-50 border border-gray-200 rounded-lg p-3 text-center"
                        placeholder="Coef"
                        keyboardType="numeric"
                        value={coefficient}
                        onChangeText={setCoefficient}
                    />
                </View>
                <TouchableOpacity
                    className="bg-indigo-600 py-3 rounded-lg items-center"
                    onPress={handleAddSubject}
                >
                    <Text className="text-white font-bold">Ajouter</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={subjects}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <View className="bg-white p-4 rounded-xl border border-gray-100 mb-2 flex-row justify-between items-center">
                        <Text className="text-gray-800 font-medium text-lg">{item.name}</Text>
                        <View className="bg-indigo-50 px-3 py-1 rounded-full">
                            <Text className="text-indigo-700 font-bold text-xs">Coef: {item.coefficient}</Text>
                        </View>
                    </View>
                )}
                ListEmptyComponent={<Text className="text-center text-gray-400 mt-4">Aucune matière définie.</Text>}
            />
        </View>
    );
}
