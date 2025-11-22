import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ClassCardProps {
    name: string;
    year: string;
    level: string;
    studentCount?: number; // Optional
    onPress: () => void;
}

export const ClassCard: React.FC<ClassCardProps> = ({ name, year, level, studentCount = 0, onPress }) => {
    return (
        <TouchableOpacity
            className="bg-white p-4 rounded-xl shadow-sm mb-3 border border-gray-100"
            onPress={onPress}
        >
            <View className="flex-row justify-between items-center mb-2">
                <Text className="text-lg font-bold text-gray-800">{name}</Text>
                <View className="bg-blue-100 px-2 py-1 rounded-md">
                    <Text className="text-blue-700 text-xs font-bold">{level}</Text>
                </View>
            </View>

            <View className="flex-row justify-between items-center">
                <Text className="text-gray-500 text-sm">{year}</Text>
                <Text className="text-gray-400 text-xs">{studentCount} Élèves</Text>
            </View>
        </TouchableOpacity>
    );
};
