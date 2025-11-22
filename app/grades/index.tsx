import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { clsx } from 'clsx';

// Assurez-vous que ces imports pointent vers vos vrais fichiers
import { SchoolService } from '@/services/SchoolService';
import { Class, Subject } from '@/db/schema'; 

export default function GradeSelectionScreen() {
    const router = useRouter();
    
    // États pour stocker les données
    const [classes, setClasses] = useState<Class[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);

    // États pour la sélection utilisateur
    const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
    const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null);
    const [selectedTrimester, setSelectedTrimester] = useState<number>(1);

    // Chargement des données au démarrage
    useEffect(() => {
        const loadData = async () => {
            try {
                const loadedClasses = await SchoolService.getClasses();
                const loadedSubjects = await SchoolService.getSubjects();
                setClasses(loadedClasses);
                setSubjects(loadedSubjects);
            } catch (error) {
                console.error("Erreur lors du chargement des données:", error);
                Alert.alert("Erreur", "Impossible de charger les classes et matières.");
            }
        };
        loadData();
    }, []);

    // Action du bouton "Commencer"
    const handleStart = () => {
        if (!selectedClassId || !selectedSubjectId) {
            Alert.alert("Attention", "Veuillez sélectionner une classe et une matière.");
            return;
        }
        
        // Navigation vers l'écran de saisie (assurez-vous que /grades/entry existe)
        router.push({
            pathname: '/grades/entry', 
            params: {
                classId: selectedClassId,
                subjectId: selectedSubjectId,
                trimester: selectedTrimester
            }
        });
    };

    return (
        <ScrollView className="flex-1 bg-gray-50 p-4">
            <Text className="text-2xl font-bold text-gray-800 mb-6">
                Saisie des Notes
            </Text>

            {/* --- 1. SÉLECTION DE LA CLASSE --- */}
            <Text className="text-gray-600 font-bold mb-2">1. Choisir la Classe</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
                {classes.map((cls) => (
                    <TouchableOpacity
                        key={cls.id}
                        onPress={() => setSelectedClassId(cls.id)}
                        className={clsx(
                            "mr-3 px-6 py-4 rounded-xl border",
                            selectedClassId === cls.id 
                                ? "bg-blue-600 border-blue-600" 
                                : "bg-white border-gray-200"
                        )}
                    >
                        <Text className={clsx(
                            "font-bold",
                            selectedClassId === cls.id ? "text-white" : "text-gray-700"
                        )}>
                            {cls.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* --- 2. SÉLECTION DE LA MATIÈRE --- */}
            <Text className="text-gray-600 font-bold mb-2">2. Choisir la Matière</Text>
            <View className="flex-row flex-wrap mb-6">
                {subjects.map((sub) => (
                    <TouchableOpacity
                        key={sub.id}
                        onPress={() => setSelectedSubjectId(sub.id)}
                        className={clsx(
                            "mr-2 mb-2 px-4 py-2 rounded-full border",
                            selectedSubjectId === sub.id 
                                ? "bg-indigo-600 border-indigo-600" 
                                : "bg-white border-gray-200"
                        )}
                    >
                        <Text className={clsx(
                            "text-sm font-medium",
                            selectedSubjectId === sub.id ? "text-white" : "text-gray-700"
                        )}>
                            {sub.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* --- 3. SÉLECTION DU TRIMESTRE --- */}
            <Text className="text-gray-600 font-bold mb-2">3. Trimestre</Text>
            <View className="flex-row mb-8 bg-white p-1 rounded-xl border border-gray-200">
                {[1, 2, 3].map((t) => (
                    <TouchableOpacity
                        key={t}
                        onPress={() => setSelectedTrimester(t)}
                        className={clsx(
                            "flex-1 py-3 rounded-lg items-center",
                            selectedTrimester === t ? "bg-gray-800" : "bg-transparent"
                        )}
                    >
                        <Text className={clsx(
                            "font-bold",
                            selectedTrimester === t ? "text-white" : "text-gray-500"
                        )}>
                            Trimestre {t}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* --- BOUTON D'ACTION --- */}
            <TouchableOpacity
                className="bg-green-600 py-4 rounded-xl items-center shadow-md mb-10"
                onPress={handleStart}
                activeOpacity={0.8}
            >
                <Text className="text-white font-bold text-lg">
                    Commencer la Saisie
                </Text>
            </TouchableOpacity>

        </ScrollView>
    );
}