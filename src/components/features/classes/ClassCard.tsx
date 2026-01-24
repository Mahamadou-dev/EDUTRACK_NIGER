import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface ClassCardProps {
    name: string;
    year: string;
    level: string;
    studentCount?: number;
    onPress: () => void;
}

export const ClassCard = ({ name, year, level, studentCount = 0, onPress }: ClassCardProps) => {
    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            style={{ backgroundColor: 'white', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, marginBottom: 16, flexDirection: 'row', alignItems: 'center' }}
        >
            <View style={{ width: 56, height: 56, backgroundColor: '#eef2ff', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 20 }}>
                <Text style={{ color: '#1e1b4b', fontSize: 20, fontWeight: 'bold' }}>{name.charAt(0)}</Text>
            </View>

            <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <Text style={{ color: '#1e1b4b', fontSize: 18, fontWeight: '900', letterSpacing: -0.5 }}>{name}</Text>
                    <View style={{ marginLeft: 12, backgroundColor: 'rgba(245, 158, 11, 0.1)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                        <Text style={{ color: '#d97706', fontSize: 8, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 }}>{level}</Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5 }}>{year}</Text>
                    <View style={{ width: 4, height: 4, backgroundColor: '#e2e8f0', borderRadius: 2, marginHorizontal: 8 }} />
                    <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5 }}>{studentCount} Élèves</Text>
                </View>
            </View>

            <Text style={{ color: '#cbd5e1', fontSize: 20, fontWeight: 'bold', marginLeft: 8 }}>→</Text>
        </TouchableOpacity>
    );
};
