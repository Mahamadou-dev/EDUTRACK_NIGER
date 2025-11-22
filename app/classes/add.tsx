import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';

export default function AddClassScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [year, setYear] = useState('2024-2025');
    const [level, setLevel] = useState('Collège');

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert("Erreur", "Le nom de la classe est requis.");
            return;
        }

        try {
            await SchoolService.addClass({ name, year, level });
            router.back();
        } catch (error) {
            Alert.alert("Erreur", "Impossible de créer la classe.");
            console.error(error);
        }
    };

    return (
        <View className="flex-1 bg-white p-6">
            <Text className="text-2xl font-bold text-gray-800 mb-6">Nouvelle Classe</Text>

            <View className="mb-4">
                <Text className="text-gray-600 mb-1 font-medium">Nom de la classe</Text>
                <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800"
                    placeholder="Ex: 6ème A"
                    value={name}
                    onChangeText={setName}
                />
            </View>

            <View className="mb-4">
                <Text className="text-gray-600 mb-1 font-medium">Année Scolaire</Text>
                <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800"
                    value={year}
                    onChangeText={setYear}
                />
            </View>

            <View className="mb-8">
                <Text className="text-gray-600 mb-1 font-medium">Niveau</Text>
                <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800"
                    value={level}
                    onChangeText={setLevel}
                />
            </View>

            <TouchableOpacity
                className="bg-blue-600 py-4 rounded-xl items-center shadow-md"
                onPress={handleSave}
            >
                <Text className="text-white font-bold text-lg">Créer la classe</Text>
            </TouchableOpacity>
        </View>
    );
}
