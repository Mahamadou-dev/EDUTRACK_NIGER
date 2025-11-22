import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';
import { Class, Student } from '@/db/schema';
import { FAB } from '@/components/common/FAB';

export default function ClassDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [cls, setCls] = useState<Class | undefined>(undefined);
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        if (!id) return;
        try {
            const classId = parseInt(id as string);
            const classData = await SchoolService.getClassById(classId);
            const studentData = await SchoolService.getStudentsByClass(classId);
            setCls(classData);
            setStudents(studentData);
        } catch (error) {
            console.error("Failed to fetch class details", error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [id])
    );

    if (loading)
        return <View className="flex-1 bg-white" />;

    return (
        <View className="flex-1 bg-gray-50">
            {/* Header */}
            <View className="bg-white p-6 border-b border-gray-200">
                <Text className="text-2xl font-bold text-gray-900">{cls?.name}</Text>
                <Text className="text-gray-500">{cls?.level} • {cls?.year}</Text>
                <Text className="text-blue-600 font-medium mt-2">{students.length} Élèves inscrits</Text>
            </View>

            {/* Student List */}
            <FlatList
                data={students}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item }) => (
                    <TouchableOpacity className="bg-white p-4 rounded-xl shadow-sm mb-2 flex-row items-center">
                        <View className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center mr-4">
                            <Text className="text-gray-600 font-bold">{item.name.charAt(0)}</Text>
                        </View>
                        <View>
                            <Text className="text-gray-800 font-bold text-lg">{item.name}</Text>
                            <Text className="text-gray-400 text-xs">Matricule: {item.id}</Text>
                        </View>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <View className="mt-10 items-center">
                        <Text className="text-gray-400">Aucun élève dans cette classe.</Text>
                    </View>
                }
            />

            <FAB onPress={() => router.push({ pathname: '/students/add', params: { classId: id } })} />
        </View>
    );
}
