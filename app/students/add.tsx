import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';

export default function AddStudentScreen() {
    const router = useRouter();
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
            router.back();
        } catch (error) {
            Alert.alert("Erreur", "Impossible d'ajouter l'élève.");
            console.error(error);
        }
    };

    return (
        <View className="flex-1 bg-white p-6">
            <Text className="text-2xl font-bold text-gray-800 mb-6">Nouvel Élève</Text>

            <View className="mb-4">
                <Text className="text-gray-600 mb-1 font-medium">Nom complet</Text>
                <TextInput
                    className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800"
                    placeholder="Ex: Moussa Ibrahim"
                    value={name}
                    onChangeText={setName}
                />
            </View>

            <View className="mb-4">
                <Text className="text-gray-600 mb-1 font-medium">Genre (M/F)</Text>
                <View className="flex-row">
                    <TouchableOpacity
                        className={`flex-1 p-4 rounded-l-xl border border-gray-200 ${gender === 'M' ? 'bg-blue-100 border-blue-200' : 'bg-gray-50'}`}
                        onPress={() => setGender('M')}
                    >
                        <Text className={`text-center font-bold ${gender === 'M' ? 'text-blue-700' : 'text-gray-500'}`}>Garçon</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`flex-1 p-4 rounded-r-xl border border-gray-200 ${gender === 'F' ? 'bg-pink-100 border-pink-200' : 'bg-gray-50'}`}
                        onPress={() => setGender('F')}
                    >
                        <Text className={`text-center font-bold ${gender === 'F' ? 'text-pink-700' : 'text-gray-500'}`}>Fille</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View className="mb-8">
                <Text className="text-gray-600 mb-1 font-medium">Contact Parent</Text>
                <TextInput 
                    className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800"
                    placeholder="Ex: 90 12 34 56"
                    keyboardType="phone-pad"
                    value={parentContact}
                    onChangeText={setParentContact}
                />
            </View>

            <TouchableOpacity 
                className="bg-blue-600 py-4 rounded-xl items-center shadow-md"
                onPress={handleSave}
            >
                <Text className="text-white font-bold text-lg">Inscrire l'élève</Text>
            </TouchableOpacity>
        </View>
    );
}
