import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { validatePassword, validatePhone } from '@/utils/auth';
import { SchoolService } from '@/services/SchoolService';

export default function SignupScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [form, setForm] = useState({
        fullName: '',
        phone: '',
        password: '',
        confirmPassword: '',
        city: '',
        commune: '',
        establishmentType: 'Collège', // Default
        establishmentName: ''
    });

    const [countryCode, setCountryCode] = useState('+227'); // Niger default
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSignup = async () => {
        // Validation
        if (!form.fullName || !form.phone || !form.password || !form.city || !form.establishmentName) {
            Alert.alert("Erreur", "Veuillez remplir tous les champs obligatoires.");
            return;
        }

        // Validate phone number
        if (!validatePhone(countryCode, form.phone)) {
            Alert.alert("Erreur", "Numéro de téléphone invalide pour ce pays.");
            return;
        }

        // Validate password
        const passwordCheck = validatePassword(form.password);
        if (!passwordCheck.valid) {
            Alert.alert("Erreur", passwordCheck.message || "Mot de passe invalide");
            return;
        }

        // Check password match
        if (form.password !== form.confirmPassword) {
            Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
            return;
        }

        try {
            setIsSubmitting(true);

            // Combine country code with phone number
            const fullPhone = countryCode + form.phone.replace(/[\s\-\(\)]/g, '');

            // Proactive check: does this phone already exist?
            const existingTeacher = await SchoolService.getTeacherByPhone(fullPhone);
            if (existingTeacher) {
                Alert.alert(
                    "Compte existant",
                    "Ce numéro de téléphone est déjà associé à un compte. Veuillez vous connecter.",
                    [
                        { text: "Annuler", style: "cancel" },
                        { text: "Se connecter", onPress: () => router.push('/auth/login') }
                    ]
                );
                return;
            }

            // Navigate to OTP verification with params
            router.push({
                pathname: '/auth/verify',
                params: {
                    ...form,
                    phone: fullPhone,
                    countryCode
                }
            });
        } catch (error) {
            Alert.alert("Erreur", "Une erreur est survenue.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    style={{ flex: 1, paddingHorizontal: 24 }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                >
                    <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 40 }}>
                        <View style={{ width: 80, height: 80, backgroundColor: '#f59e0b', borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 15 }}>
                            <Text style={{ fontSize: 32 }}>👨‍🏫</Text>
                        </View>
                        <Text style={{ color: 'white', fontSize: 36, fontWeight: '900', letterSpacing: -1.5, textAlign: 'center' }}>Bienvenue</Text>
                        <Text style={{ color: '#a5b4fc', fontSize: 14, fontWeight: '500', textAlign: 'center', marginTop: 8, paddingHorizontal: 32 }}>
                            Créez votre compte enseignant pour gérer vos classes et élèves.
                        </Text>
                    </View>

                    <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 40, padding: 24, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' }}>

                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginLeft: 12 }}>Identité</Text>
                            <TextInput
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                                placeholder="Nom & Prénom Complet"
                                placeholderTextColor="#94a3b8"
                                value={form.fullName}
                                onChangeText={(text) => setForm({ ...form, fullName: text })}
                            />
                        </View>

                        <View style={{ marginBottom: 20 }}>
                            <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginLeft: 12 }}>Téléphone</Text>
                            <View style={{ flexDirection: 'row', gap: 12 }}>
                                <View style={{ width: 96 }}>
                                    <TextInput
                                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: '900', fontSize: 16, textAlign: 'center' }}
                                        value={countryCode}
                                        onChangeText={setCountryCode}
                                        placeholder="+227"
                                        placeholderTextColor="#94a3b8"
                                        keyboardType="phone-pad"
                                    />
                                </View>
                                <TextInput
                                    style={{ flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: '900', fontSize: 16 }}
                                    placeholder="99 00 00 00"
                                    placeholderTextColor="#94a3b8"
                                    keyboardType="phone-pad"
                                    value={form.phone}
                                    onChangeText={(text) => setForm({ ...form, phone: text })}
                                />
                            </View>
                        </View>

                        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
                            <View style={{ flex: 1 }}>
                                <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginLeft: 12 }}>Mot de Passe</Text>
                                <TextInput
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                                    placeholder="Min. 6 car."
                                    placeholderTextColor="#94a3b8"
                                    secureTextEntry
                                    value={form.password}
                                    onChangeText={(text) => setForm({ ...form, password: text })}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginLeft: 12 }}>Confirmation</Text>
                                <TextInput
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                                    placeholder="Retapez"
                                    placeholderTextColor="#94a3b8"
                                    secureTextEntry
                                    value={form.confirmPassword}
                                    onChangeText={(text) => setForm({ ...form, confirmPassword: text })}
                                />
                            </View>
                        </View>

                        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
                            <View style={{ flex: 1 }}>
                                <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginLeft: 12 }}>Ville</Text>
                                <TextInput
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                                    placeholder="Ex: Niamey"
                                    placeholderTextColor="#94a3b8"
                                    value={form.city}
                                    onChangeText={(text) => setForm({ ...form, city: text })}
                                />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10, marginLeft: 12 }}>Commune</Text>
                                <TextInput
                                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                                    placeholder="Ex: I"
                                    placeholderTextColor="#94a3b8"
                                    value={form.commune}
                                    onChangeText={(text) => setForm({ ...form, commune: text })}
                                />
                            </View>
                        </View>

                        <View>
                            <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 12, marginLeft: 12 }}>Établissement</Text>
                            <View style={{ flexDirection: 'row', marginBottom: 16, gap: 12 }}>
                                {['Primaire', 'Collège', 'Lycée'].map((type) => (
                                    <TouchableOpacity
                                        key={type}
                                        onPress={() => setForm({ ...form, establishmentType: type })}
                                        style={{ flex: 1, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, backgroundColor: form.establishmentType === type ? '#f59e0b' : 'transparent', borderColor: form.establishmentType === type ? '#f59e0b' : 'rgba(255, 255, 255, 0.2)' }}
                                    >
                                        <Text style={{ fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5, color: form.establishmentType === type ? '#1e1b4b' : 'white' }}>
                                            {type}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TextInput
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', height: 64, paddingHorizontal: 24, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', fontWeight: 'bold', fontSize: 16 }}
                                placeholder="Nom de l'établissement"
                                placeholderTextColor="#94a3b8"
                                value={form.establishmentName}
                                onChangeText={(text) => setForm({ ...form, establishmentName: text })}
                            />
                        </View>

                    </View>

                    <TouchableOpacity
                        style={{ backgroundColor: 'white', marginTop: 24, paddingVertical: 16, borderRadius: 32, alignItems: 'center', shadowColor: '#fff', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 2 }}
                        onPress={handleSignup}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <Text style={{ color: '#1e1b4b', fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5 }}>Traitement...</Text>
                        ) : (
                            <Text style={{ color: '#1e1b4b', fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5 }}>Continuer</Text>
                        )}
                    </TouchableOpacity>

                    <View style={{ marginTop: 32, flexDirection: 'row', justifyContent: 'center' }}>
                        <Text style={{ color: '#a5b4fc' }}>Déjà un compte ? </Text>
                        <Link href="/auth/login" asChild>
                            <TouchableOpacity>
                                <Text style={{ color: 'white', fontWeight: 'bold', textDecorationLine: 'underline' }}>Se connecter</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
