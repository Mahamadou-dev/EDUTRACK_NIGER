import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSchoolStore } from '@/store/useSchoolStore';
import { SchoolService } from '@/services/SchoolService';
import { generateOTP, SmsService } from '@/services/SmsService';
import { hashPassword } from '@/utils/auth';

export default function VerifyScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams();
    const { login } = useSchoolStore();

    const [code, setCode] = useState('');
    const [sentCode, setSentCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);

    // Send OTP on mount
    useEffect(() => {
        sendOTP();
    }, []);

    const sendOTP = async () => {
        if (!params.phone) return;

        try {
            setIsSending(true);
            const newCode = generateOTP();
            setSentCode(newCode);

            const result = await SmsService.sendOTP(params.phone as string, newCode);

            if (!result.success) {
                // FALLBACK: If SMS fails (e.g. wrong keys), show the code in an alert for testing
                Alert.alert(
                    "Service SMS",
                    "Impossible d'envoyer le SMS. Pour le test, votre code est: " + newCode,
                    [{ text: "OK" }]
                );
            }
            return result;
        } catch (error) {
            console.error(error);
        } finally {
            setIsSending(false);
        }
    };

    const handleResend = () => {
        Alert.alert("Infos", "La vérification est actuellement désactivée.");
    };

    const handleVerify = async () => {
        if (!code || code.length !== 6) {
            Alert.alert("Erreur", "Veuillez saisir le code de 6 chiffres.");
            return;
        }

        if (code !== sentCode) {
            Alert.alert("Erreur", "Code de vérification incorrect.");
            return;
        }

        try {
            setIsLoading(true);

            // Robust check for missing params (e.g. reload or back button issue)
            if (!params.phone || !params.password || !params.fullName) {
                Alert.alert("Erreur", "Session de création de compte expirée. Veuillez recommencer.");
                router.replace('/auth/signup');
                return;
            }

            // Hash password
            const hashedPassword = await hashPassword(params.password as string);

            // Save teacher to database
            const newTeacher = await SchoolService.registerTeacher({
                fullName: params.fullName as string,
                phone: params.phone as string,
                password: hashedPassword,
                city: params.city as string,
                commune: (params.commune as string) || null,
                establishmentType: params.establishmentType as string,
                establishmentName: params.establishmentName as string,
            });

            // Login in Global Store
            login(newTeacher);

            // Success message
            Alert.alert(
                "Succès",
                "Votre compte a été créé avec succès !",
                [{ text: "OK", onPress: () => router.replace('/') }]
            );

        } catch (error: any) {
            console.error('Registration Error:', error);

            // Check for duplicate phone number
            if (error.message && error.message.includes('UNIQUE')) {
                Alert.alert("Erreur", "Ce numéro de téléphone est déjà utilisé.");
            } else {
                Alert.alert("Erreur", "Impossible de créer le compte. Veuillez réessayer.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, paddingHorizontal: 24, justifyContent: 'center' }}
            >
                <View style={{ alignItems: 'center', marginBottom: 48 }}>
                    <Text style={{ fontSize: 40, marginBottom: 16 }}>🔐</Text>
                    <Text style={{ color: 'white', fontSize: 32, fontWeight: '900', letterSpacing: -1.5, textAlign: 'center' }}>Vérification</Text>
                    <Text style={{ color: '#a5b4fc', fontSize: 14, fontWeight: '500', textAlign: 'center', marginTop: 8, paddingHorizontal: 32 }}>
                        Veuillez saisir le code que nous avons envoyé au <Text style={{ color: '#f59e0b', fontWeight: 'bold' }}>{params.phone}</Text>
                    </Text>
                </View>

                <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 24, padding: 32, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 16, textAlign: 'center' }}>Mode Test</Text>
                    <TextInput
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 20, borderRadius: 16, borderWidth: 2, borderColor: 'rgba(245, 158, 11, 0.5)', fontWeight: '900', fontSize: 30, textAlign: 'center', letterSpacing: 10 }}
                        placeholder="SKIP"
                        placeholderTextColor="#94a3b8"
                        keyboardType="number-pad"
                        maxLength={6}
                        value={code}
                        onChangeText={setCode}
                        autoFocus
                    />
                </View>

                <TouchableOpacity
                    style={{ backgroundColor: '#f59e0b', marginTop: 32, paddingVertical: 20, borderRadius: 32, alignItems: 'center', shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}
                    onPress={handleVerify}
                    disabled={isLoading || isSending}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#1e1b4b" />
                    ) : (
                        <Text style={{ color: '#1e1b4b', fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5 }}>Confirmer</Text>
                    )}
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 24 }}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold' }}>← Modifier mon numéro</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleResend} disabled={isSending}>
                        <Text style={{ color: '#f59e0b', fontSize: 12, fontWeight: 'bold' }}>
                            {isSending ? 'Envoi...' : 'Renvoyer le code'}
                        </Text>
                    </TouchableOpacity>
                </View>

            </KeyboardAvoidingView>
        </View>
    );
}
