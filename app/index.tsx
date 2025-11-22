import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { DashboardCard } from '@/components/features/dashboard/DashboardCard';
import { useSchoolStore } from '@/store/useSchoolStore';

export default function Dashboard() {
    const router = useRouter();
    const { teacherName, schoolName } = useSchoolStore();

    // Mock Data for MVP Display
    const stats = {
        totalStudents: 142,
        classAverage: 11.5,
        alerts: 3,
        classes: 4
    };

    return (
        <ScrollView className="flex-1 bg-gray-100 px-4 pt-4">

            {/* Welcome Section */}
            <View className="mb-6">
                <Text className="text-gray-500 text-sm">Bienvenue,</Text>
                <Text className="text-2xl font-bold text-gray-900">{teacherName}</Text>
                <Text className="text-gray-400 text-xs">{schoolName}</Text>
            </View>

            {/* Stats Grid */}
            <View className="flex-row flex-wrap justify-between mb-6">
                <DashboardCard
                    title="Élèves"
                    value={stats.totalStudents}
                    subtitle="Total inscrits"
                />
                <DashboardCard
                    title="Moyenne"
                    value={stats.classAverage.toFixed(1)}
                    subtitle="Classe actuelle"
                    color="bg-blue-50"
                />
                <DashboardCard
                    title="Alertes"
                    value={stats.alerts}
                    subtitle="À surveiller"
                    color="bg-red-50"
                />
                <DashboardCard
                    title="Classes"
                    value={stats.classes}
                    subtitle="Total géré"
                />
            </View>

            {/* Quick Actions */}
            <Text className="text-lg font-bold text-gray-800 mb-3">Actions Rapides</Text>
            <View className="flex-row justify-between mb-8">
                <ActionButton
                    label="Saisir Notes"
                    color="bg-indigo-600"
                    onPress={() => router.push('/grades')}
                />
                <ActionButton
                    label="Matières"
                    color="bg-emerald-600"
                    onPress={() => router.push('/subjects')}
                />
                <ActionButton
                    label="Classes"
                    color="bg-orange-500"
                    onPress={() => router.push('/classes')}
                />
            </View>

            {/* Recent Insights (Mock AI) */}
            <Text className="text-lg font-bold text-gray-800 mb-3">Insights (IA)</Text>
            <View className="bg-white p-4 rounded-xl shadow-sm mb-8">
                <InsightItem
                    type="warning"
                    text="3 élèves en baisse significative en Mathématiques."
                />
                <InsightItem
                    type="success"
                    text="La moyenne de la 6ème A a augmenté de 0.5 points."
                />
            </View>
        </ScrollView>
    );
}

// Helper Components
interface ActionButtonProps {
    label: string;
    color: string;
    onPress: () => void;
}

const ActionButton = ({ label, color, onPress }: ActionButtonProps) => {
    return (
        <TouchableOpacity
            className={`${color} py-3 px-4 rounded-xl w-[31%] items-center justify-center`}
            onPress={onPress}
        >
            <Text className="text-white font-bold text-sm">{label}</Text>
        </TouchableOpacity>
    );
};

interface InsightItemProps {
    type: 'warning' | 'success';
    text: string;
}

const InsightItem = ({ type, text }: InsightItemProps) => {
    return (
        <View className="flex-row items-center mb-3 last:mb-0">
            <View className={`w-2 h-2 rounded-full mr-3 ${type === 'warning' ? 'bg-red-500' : 'bg-green-500'}`} />
            <Text className="text-gray-600 text-sm flex-1">{text}</Text>
        </View>
    );
};
