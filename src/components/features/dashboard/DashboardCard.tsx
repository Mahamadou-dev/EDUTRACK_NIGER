import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface DashboardCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    color?: string;
    onPress?: () => void;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
    title,
    value,
    subtitle,
    color = 'bg-white',
    onPress
}) => {
    return (
        <TouchableOpacity
            className={`${color} p-4 rounded-2xl shadow-sm mb-4 w-[48%]`} 
            onPress={onPress}
        >
            <Text className="text-gray-500 text-xs uppercase font-bold mb-1">{title}</Text>
            <Text className="text-2xl font-bold text-gray-800 mb-1">{value}</Text>
            {subtitle && <Text className="text-gray-400 text-xs">{subtitle}</Text>}
        </TouchableOpacity>
    );
};
