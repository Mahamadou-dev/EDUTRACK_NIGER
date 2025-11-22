import React from 'react';
import { TouchableOpacity, Text } from 'react-native';

interface FABProps {
    onPress: () => void;
    label?: string; // Optional label, usually just a '+' icon
}

export const FAB: React.FC<FABProps> = ({ onPress, label = '+' }) => {
    return (
        <TouchableOpacity
            className="absolute bottom-6 right-6 bg-blue-600 w-14 h-14 rounded-full items-center justify-center shadow-lg"
            onPress={onPress}
        >
            <Text className="text-white text-3xl font-light pb-1">{label}</Text>
        </TouchableOpacity>
    );
};
