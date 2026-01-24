import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { useSchoolStore } from '@/store/useSchoolStore';
import { verifyPassword } from '@/utils/auth';

export default function LoginScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { setTeacher, setAuthenticated } = useSchoolStore();

    const [countryCode, setCountryCode] = useState('+227');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!phone.trim() || !password.trim()) {
            return Alert.alert("Erreur", "Téléphone et mot de passe requis.");
        }

        try {
            setLoading(true);

            // Combine country code with phone
            const fullPhone = countryCode + phone.replace(/[\s\-\(\)]/g, '');

            // Get teacher by phone
            const teacher = await SchoolService.getTeacherByPhone(fullPhone);

            if (!teacher) {
                Alert.alert("Erreur", "Compte introuvable pour ce numéro.");
                return;
            }

            // Verify password
            const isPasswordValid = await verifyPassword(password, teacher.password);

            if (!isPasswordValid) {
                Alert.alert("Erreur", "Mot de passe incorrect.");
                return;
            }

            // Login successful
            setTeacher(teacher);
            setAuthenticated(true);
            router.replace('/'); // Go to Dashboard

        } catch (error) {
            console.error('Login Error:', error);
            Alert.alert("Erreur", "Connexion impossible. Veuillez réessayer.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 32 }}
            >

                <View style={{ alignItems: 'center', marginBottom: 48 }}>
                    <Text style={{ fontSize: 36, color: 'white', fontWeight: '900', letterSpacing: -1.5 }}>EduTrack</Text>
                    <Text style={{ color: '#f59e0b', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 4, fontSize: 12, marginTop: 8 }}>Niger</Text>
                </View>

                <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: 32, borderRadius: 40, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <Text style={{ color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' }}>Connexion</Text>

                    <View style={{ marginBottom: 16 }}>
                        <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 8 }}>Téléphone</Text>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            <View style={{ width: 80 }}>
                                <TextInput
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16, textAlign: 'center' }}
                                    value={countryCode}
                                    onChangeText={setCountryCode}
                                    placeholder="+227"
                                    placeholderTextColor="#64748b"
                                    keyboardType="phone-pad"
                                />
                            </View>
                            <TextInput
                                style={{ flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                                placeholder="99 00 00 00"
                                placeholderTextColor="#64748b"
                                keyboardType="phone-pad"
                                value={phone}
                                onChangeText={setPhone}
                            />
                        </View>
                    </View>

                    <View style={{ marginBottom: 24 }}>
                        <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 8 }}>Mot de Passe</Text>
                        <TextInput
                            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                            placeholder="Votre mot de passe"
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
                        <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                            {loading ? 'Connexion en cours...' : 'Se Connecter'}
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={{ marginTop: 32, flexDirection: 'row', justifyContent: 'center' }}>
                    <Text style={{ color: '#a5b4fc', fontSize: 14 }}>Pas encore de compte ? </Text>
                    <Link href="/auth/signup" asChild>
                        <TouchableOpacity>
                            <Text style={{ color: 'white', fontWeight: 'bold', textDecorationLine: 'underline' }}>S'inscrire</Text>
                        </TouchableOpacity>
                    </Link>
                </View>

                <View style={{ marginTop: 16, alignItems: 'center' }}>
                    <Link href="/auth/admin" asChild>
                        <TouchableOpacity style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                            <Text style={{ color: '#f59e0b', fontSize: 12, fontWeight: 'bold' }}>🔐 Connexion Admin</Text>
                        </TouchableOpacity>
                    </Link>
                </View>

            </KeyboardAvoidingView>
        </View>
    );
}
