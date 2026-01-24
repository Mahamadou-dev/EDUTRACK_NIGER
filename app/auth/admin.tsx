import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSchoolStore } from '@/store/useSchoolStore';

export default function AdminLoginScreen() {
    const router = useRouter();
    const { setAuthenticated } = useSchoolStore();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) {
            return Alert.alert("Erreur", "Identifiant et mot de passe requis.");
        }

        setLoading(true);

        // Hardcoded admin credentials
        if (username === 'admin' && password === 'admin123') {
            setAuthenticated(true);
            router.replace('/admin');
        } else {
            Alert.alert("Erreur", "Identifiants incorrects.");
        }

        setLoading(false);
    };

    const insets = useSafeAreaInsets();

    return (
        <View style={{ flex: 1, backgroundColor: '#0f172a', paddingTop: insets.top }}>
            <StatusBar style="light" />
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}>

                <TouchableOpacity
                    onPress={() => router.back()}
                    style={{ position: 'absolute', top: 48, left: 24, backgroundColor: 'rgba(255, 255, 255, 0.1)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 32 }}
                >
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>← Retour</Text>
                </TouchableOpacity>

                <View style={{ alignItems: 'center', marginBottom: 48 }}>
                    <Text style={{ fontSize: 40, marginBottom: 8 }}>🔐</Text>
                    <Text style={{ color: 'white', fontSize: 36, fontWeight: '900', letterSpacing: -1.5 }}>Admin</Text>
                    <Text style={{ color: '#f59e0b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 4, fontSize: 12, marginTop: 8 }}>EduTrack Niger</Text>
                </View>

                <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: 32, borderRadius: 40, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' }}>Connexion Administrateur</Text>

                    <View style={{ marginBottom: 16 }}>
                        <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 8 }}>Identifiant</Text>
                        <TextInput
                            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 18 }}
                            placeholder="admin"
                            placeholderTextColor="#64748b"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={{ marginBottom: 24 }}>
                        <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 8 }}>Mot de passe</Text>
                        <TextInput
                            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 18 }}
                            placeholder="••••••••"
                            placeholderTextColor="#64748b"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    <TouchableOpacity
                        onPress={handleLogin}
                        disabled={loading}
                        style={{ backgroundColor: '#f59e0b', paddingVertical: 20, borderRadius: 24, alignItems: 'center', shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}
                    >
                        <Text style={{ color: '#0f172a', fontWeight: '900', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                            {loading ? 'Connexion...' : 'Se Connecter'}
                        </Text>
                    </TouchableOpacity>
                </View>

            </KeyboardAvoidingView>
        </View>
    );
}
