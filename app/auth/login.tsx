    import React, { useState, useEffect } from 'react';
    import { View, Text, TouchableOpacity, Alert } from 'react-native';
    import { useRouter } from 'expo-router';
    import { useSchoolStore } from '@/store/useSchoolStore';

    export default function LoginScreen() {
        const router = useRouter();
        const { login, isAuthenticated } = useSchoolStore();
        const [pin, setPin] = useState('');

        useEffect(() => {
            if (isAuthenticated) {
                router.replace('/');
            }
        }, [isAuthenticated]);

        const handlePress = (digit: string) => {
            if (pin.length < 4) {
                const newPin = pin + digit;
                setPin(newPin);
                if (newPin.length === 4) {
                    checkPin(newPin);
                }
            }
        };

        const checkPin = (inputPin: string) => {
            if (inputPin === '1234') { // Hardcoded for MVP
                login();
                router.replace('/');
            } else {
                Alert.alert("Erreur", "Code PIN incorrect");
                setPin('');
            }
        };

        const handleDelete = () => {
            setPin(pin.slice(0, -1));
        };

        return (
            <View className="flex-1 bg-blue-900 justify-center items-center p-8">
                <Text className="text-white text-3xl font-bold mb-2">EDUTRACK NIGER</Text>
                <Text className="text-blue-200 text-sm mb-10">Gestion Scolaire Offline</Text>

                <View className="flex-row space-x-4 mb-10 h-4">
                    {[0, 1, 2, 3].map((i) => (
                        <View
                            key={i}
                            className={`w-4 h-4 rounded-full ${i < pin.length ? 'bg-white' : 'bg-blue-700'}`}
                        />
                    ))}
                </View>

                <View className="flex-row flex-wrap justify-center w-64">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <TouchableOpacity
                            key={num}
                            className="w-16 h-16 bg-blue-800 rounded-full justify-center items-center m-2"
                            onPress={() => handlePress(num.toString())}
                        >
                            <Text className="text-white text-2xl font-bold">{num}</Text>
                        </TouchableOpacity>
                    ))}
                    <View className="w-16 h-16 m-2" />
                    <TouchableOpacity
                        className="w-16 h-16 bg-blue-800 rounded-full justify-center items-center m-2"
                        onPress={() => handlePress('0')}
                    >
                        <Text className="text-white text-2xl font-bold">0</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className="w-16 h-16 justify-center items-center m-2"
                        onPress={handleDelete}
                    >
                        <Text className="text-white text-lg font-bold">⌫</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }
