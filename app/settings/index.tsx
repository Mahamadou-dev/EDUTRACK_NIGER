import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, TextInput, Modal, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSchoolStore } from '@/store/useSchoolStore';
import { SchoolService } from '@/services/SchoolService';
import AppwriteSyncService from '@/services/AppwriteSyncService';

export default function SettingsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacher, logout, setTeacher } = useSchoolStore();

    // Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [form, setForm] = useState({
        fullName: teacher?.fullName || '',
        phone: teacher?.phone || '',
        establishmentName: teacher?.establishmentName || '',
        city: teacher?.city || ''
    });

    // Sync State
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSync, setLastSync] = useState<string | null>(null);
    const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');

    const handleLogout = () => {
        Alert.alert(
            "Déconnexion",
            "Voulez-vous vraiment vous déconnecter ?",
            [
                { text: "Annuler", style: "cancel" },
                {
                    text: "Se déconnecter",
                    style: "destructive",
                    onPress: async () => {
                        await logout();
                        router.replace('/auth/login');
                    }
                }
            ]
        );
    };

    const handleUpdate = async () => {
        if (!teacher) return;
        try {
            const updated = await SchoolService.updateTeacher(teacher.id!, {
                fullName: form.fullName,
                phone: form.phone,
                establishmentName: form.establishmentName,
                city: form.city
            });
            setTeacher(updated);
            setIsEditing(false);
            Alert.alert("Succès", "Profil mis à jour.");
        } catch (error) {
            Alert.alert("Erreur", "Mise à jour échouée.");
        }
    };

    const handleSync = async () => {
        if (!teacher) {
            Alert.alert("Erreur", "Aucun compte connecté");
            return;
        }

        try {
            setIsSyncing(true);
            setSyncStatus('syncing');

            // Vérifier la connexion
            const isOnline = await AppwriteSyncService.isOnline();
            if (!isOnline) {
                Alert.alert("Erreur", "Pas de connexion internet");
                setSyncStatus('error');
                return;
            }

            // Synchroniser toutes les données
            const result = await AppwriteSyncService.syncAllTeacherData(teacher);

            if (result.success) {
                setLastSync(new Date().toLocaleString('fr-FR'));
                setSyncStatus('success');
                Alert.alert(
                    "Synchronisation Réussie",
                    `${result.syncedCount} éléments synchronisés avec le cloud.`,
                    [{ text: "OK" }]
                );
            } else {
                setSyncStatus('error');
                Alert.alert(
                    "Synchronisation Partielle",
                    `${result.syncedCount} éléments synchronisés.\n\nErreurs:\n${result.errors.join('\n')}`,
                    [{ text: "OK" }]
                );
            }
        } catch (error: any) {
            setSyncStatus('error');
            Alert.alert("Erreur", error.message || "Échec de la synchronisation");
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 50 }}>
                {/* Header */}
                <View style={{ padding: 24, paddingBottom: 32 }}>
                    <TouchableOpacity
                        onPress={() => router.back()}
                        style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', width: 80, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', marginBottom: 24 }}
                    >
                        <Text style={{ color: '#a5b4fc', fontSize: 10, fontWeight: 'bold', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 1 }}>Retour</Text>
                    </TouchableOpacity>
                    <Text style={{ color: 'white', fontSize: 32, fontWeight: '900', letterSpacing: -1.5 }}>Paramètres</Text>
                    <Text style={{ color: '#a5b4fc', fontSize: 14 }}>Gérez votre profil et vos préférences</Text>
                </View>

                {/* Profile Card */}
                <View style={{ marginHorizontal: 24, backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', marginBottom: 16 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <View style={{ width: 64, height: 64, backgroundColor: '#f59e0b', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 4 }}>
                            <Text style={{ color: '#1e1b4b', fontSize: 32, fontWeight: '900' }}>{teacher?.fullName?.charAt(0)}</Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => setIsEditing(true)}
                            style={{ backgroundColor: '#6366f1', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 32 }}
                        >
                            <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>Modifier</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={{ color: 'white', fontSize: 20, fontWeight: '900', marginBottom: 4 }}>{teacher?.fullName}</Text>
                    <Text style={{ color: '#a5b4fc', fontSize: 14, marginBottom: 16 }}>{teacher?.phone}</Text>

                    <View style={{ height: 1, backgroundColor: 'rgba(255, 255, 255, 0.1)', width: '100%', marginVertical: 16 }} />

                    <InfoRow label="Ville" value={teacher?.city} />
                    <InfoRow label="Établissement" value={teacher?.establishmentName} />
                    <InfoRow label="Type" value={teacher?.establishmentType} />
                </View>

                {/* Cloud Sync Section */}
                <View style={{ marginHorizontal: 24, backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.2)', marginBottom: 16 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                        <Text style={{ fontSize: 24, marginRight: 12 }}>☁️</Text>
                        <View style={{ flex: 1 }}>
                            <Text style={{ color: 'white', fontSize: 18, fontWeight: '900' }}>Synchronisation Cloud</Text>
                            <Text style={{ color: '#6ee7b7', fontSize: 12 }}>Sauvegarde automatique avec Appwrite</Text>
                        </View>
                    </View>

                    {lastSync && (
                        <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 12, borderRadius: 16, marginBottom: 16 }}>
                            <Text style={{ color: '#94a3b8', fontSize: 10 }}>Dernière sync</Text>
                            <Text style={{ color: 'white', fontSize: 14, fontWeight: 'bold' }}>{lastSync}</Text>
                        </View>
                    )}

                    <TouchableOpacity
                        onPress={handleSync}
                        disabled={isSyncing}
                        style={{
                            paddingVertical: 16,
                            borderRadius: 16,
                            alignItems: 'center',
                            flexDirection: 'row',
                            justifyContent: 'center',
                            backgroundColor: isSyncing ? '#64748b' : (syncStatus === 'success' ? '#10b981' : (syncStatus === 'error' ? '#f43f5e' : '#14b8a6'))
                        }}
                    >
                        {isSyncing ? (
                            <>
                                <ActivityIndicator color="#fff" size="small" />
                                <Text style={{ color: 'white', fontWeight: 'bold', marginLeft: 8 }}>Synchronisation...</Text>
                            </>
                        ) : (
                            <Text style={{ color: 'white', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 }}>
                                {syncStatus === 'success' ? '✓ Synchronisé' :
                                    syncStatus === 'error' ? '⚠ Réessayer' :
                                        '↻ Synchroniser Maintenant'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <Text style={{ color: '#94a3b8', fontSize: 10, textAlign: 'center', marginTop: 12 }}>
                        Vos données sont sauvegardées dans le cloud pour éviter toute perte
                    </Text>
                </View>

                {/* Logout Button */}
                <View style={{ marginHorizontal: 24 }}>
                    <TouchableOpacity
                        onPress={handleLogout}
                        style={{ backgroundColor: 'rgba(244, 63, 94, 0.1)', paddingVertical: 20, borderRadius: 32, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(244, 63, 94, 0.2)' }}
                    >
                        <Text style={{ color: '#fb7185', fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2 }}>Se Déconnecter</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Edit Modal */}
            <Modal visible={isEditing} animationType="slide" transparent>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' }}
                >
                    <View style={{ backgroundColor: '#1e1b4b', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 32, borderTopWidth: 2, borderTopColor: '#f59e0b' }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                            <Text style={{ color: 'white', fontSize: 24, fontWeight: '900' }}>Modifier le Profil</Text>
                            <TouchableOpacity
                                onPress={() => setIsEditing(false)}
                                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }}
                            >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <EditInput label="Nom Complet" value={form.fullName} onChange={(text: string) => setForm({ ...form, fullName: text })} />
                        <EditInput label="Téléphone" value={form.phone} onChange={(text: string) => setForm({ ...form, phone: text })} keyboard="phone-pad" />
                        <EditInput label="Établissement" value={form.establishmentName} onChange={(text: string) => setForm({ ...form, establishmentName: text })} />
                        <EditInput label="Ville" value={form.city} onChange={(text: string) => setForm({ ...form, city: text })} />

                        <TouchableOpacity
                            onPress={handleUpdate}
                            style={{ backgroundColor: '#f59e0b', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 24 }}
                        >
                            <Text style={{ color: '#1e1b4b', fontWeight: 'bold', textTransform: 'uppercase' }}>Sauvegarder</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
}

const InfoRow = ({ label, value }: { label: string; value?: string }) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <Text style={{ color: '#94a3b8', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</Text>
        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 14 }}>{value}</Text>
    </View>
);

const EditInput = ({ label, value, onChange, keyboard }: any) => (
    <View style={{ marginBottom: 16 }}>
        <Text style={{ color: '#a5b4fc', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 8 }}>{label}</Text>
        <TextInput
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: 'white', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', fontWeight: 'bold' }}
            value={value}
            onChangeText={onChange}
            keyboardType={keyboard || 'default'}
            placeholderTextColor="#666"
        />
    </View>
);


