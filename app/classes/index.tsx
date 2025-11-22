import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, Text } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SchoolService } from '@/services/SchoolService';
import { Class } from '@/db/schema';
import { ClassCard } from '@/components/features/classes/ClassCard';
import { FAB } from '@/components/common/FAB';

export default function ClassListScreen() {
    const router = useRouter();
    const [classes, setClasses] = useState<Class[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchClasses = async () => {
        try {
            const data = await SchoolService.getClasses();
            setClasses(data);
        } catch (error) {
            console.error("Failed to fetch classes", error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchClasses();
        }, [])
    );

    return (
        <View className="flex-1 bg-gray-50 px-4 pt-4">
            {classes.length === 0 && !loading ? (
                <View className="flex-1 justify-center items-center">
                    <Text className="text-gray-400 text-lg">Aucune classe trouvée.</Text>
                    <Text className="text-gray-400 text-sm">Appuyez sur + pour en créer une.</Text>
                </View>
            ) : (
                <FlatList
                    data={classes}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <ClassCard
                            name={item.name}
                            year={item.year}
                            level={item.level}
                            onPress={() => router.push(`/classes/${item.id}`)}
                        />
                    )}
                />
            )}

            <FAB onPress={() => router.push('/classes/add')} />
        </View>
    );
}
