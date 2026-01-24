import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { SchoolService } from '@/services/SchoolService';
import { useSchoolStore } from '@/store/useSchoolStore';
import { Student } from '@/db/schema';
import { ScreenHeader } from '@/components/common';

export default function StudentBulletinScreen() {
    const { studentId, classId } = useLocalSearchParams();
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacher } = useSchoolStore();

    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [student, setStudent] = useState<Student | undefined>(undefined);
    const [stats, setStats] = useState<any>(null); // Type this properly if possible

    const sId = parseInt(studentId as string);
    const cId = parseInt(classId as string);

    const fetchData = async () => {
        if (!studentId || !classId) return;
        try {
            setLoading(true);

            // Fetch student info
            // Optimally we should have getStudentById, but we can filter from class for now or use the helper if exists
            // Let's use getStudentsByClass and find
            const students = await SchoolService.getStudentsByClass(cId);
            const foundStudent = students.find(s => s.id === sId);
            setStudent(foundStudent);

            // Fetch stats
            const statsData = await SchoolService.getStudentGlobalAverage(sId, cId);
            setStats(statsData);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [studentId, classId])
    );

    const generateHtml = () => {
        const rows = stats?.details.map((item: any) => `
            <tr>
                <td style="padding: 12px; border-bottom: 1px solid #eee;">
                    <div style="font-weight: bold; color: #1e1b4b;">${item.subjectName}</div>
                </td>
                <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.subjectCoef}</td>
                <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">
                    ${item.examsTaken ? `<span style="font-weight: bold;">${item.average}/20</span>` : '<span style="color: #999;">-</span>'}
                </td>
                <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
                    ${item.examsTaken ? `<b>${(item.average * item.subjectCoef).toFixed(2)}</b>` : '-'}
                </td>
            </tr>
        `).join('') || '';

        return `
            <html>
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
            </head>
            <body style="font-family: Helvetica, Arial, sans-serif; padding: 40px; color: #333;">
                <div style="text-align: center; margin-bottom: 40px;">
                    <h2 style="margin: 0; color: #1e1b4b; text-transform: uppercase; font-size: 14px; letter-spacing: 2px;">${teacher?.establishmentName || 'ÉTABLISSEMENT SCOLAIRE'}</h2>
                    <p style="margin: 5px 0; font-size: 10px; color: #666; text-transform: uppercase;">${teacher?.city || ''}</p>
                </div>

                <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 30px; border: 1px solid #eee;">
                    <h1 style="margin: 0; font-size: 24px; color: #1e1b4b;">Bulletin de Notes</h1>
                    <div style="margin-top: 10px; font-size: 14px;">
                        <p style="margin: 5px 0;"><b>Élève :</b> ${student?.name}</p>
                        <p style="margin: 5px 0;"><b>Classe :</b> N/A</p> 
                    </div>
                </div>

                <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                    <thead>
                        <tr style="background-color: #1e1b4b; color: white;">
                            <th style="padding: 10px; text-align: left; border-radius: 6px 0 0 6px;">Matière</th>
                            <th style="padding: 10px; text-align: center;">Coef</th>
                            <th style="padding: 10px; text-align: center;">Moyenne</th>
                            <th style="padding: 10px; text-align: right; border-radius: 0 6px 6px 0;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>

                <div style="text-align: right; margin-top: 20px;">
                    <div style="display: inline-block; background-color: #f59e0b; padding: 15px 30px; border-radius: 12px; color: white;">
                        <div style="font-size: 10px; text-transform: uppercase; font-weight: bold; opacity: 0.8;">Moyenne Générale</div>
                        <div style="font-size: 32px; font-weight: bold;">${stats?.globalAverage} <span style="font-size: 14px;">/ 20</span></div>
                    </div>
                </div>

                <div style="margin-top: 60px; border-top: 2px solid #eee; padding-top: 20px; text-align: center; font-size: 10px; color: #999;">
                    Généré via EduTrack Niger • Assistant Enseignant
                </div>
            </body>
            </html>
        `;
    };

    const handleExportPdf = async () => {
        try {
            setExporting(true);
            const html = generateHtml();
            const { uri } = await printToFileAsync({ html });

            await shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } catch (error) {
            Alert.alert("Erreur", "Impossible de générer le PDF.");
            console.error(error);
        } finally {
            setExporting(false);
        }
    };

    if (loading) return <View style={{ flex: 1, backgroundColor: '#1e1b4b', justifyContent: 'center' }}><ActivityIndicator color="#f59e0b" /></View>;

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b' }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title={student?.name || 'Bulletin'}
                subtitle="Résultats Académiques"
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Classes', href: '/classes' },
                    { label: 'Bulletin' }
                ]}
                rightAction={{
                    icon: 'PDF',
                    onPress: handleExportPdf
                }}
            />

            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}>
                <View style={{ paddingHorizontal: 24, paddingTop: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <View style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 32, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)', alignItems: 'center' }}>
                        <Text style={{ color: '#d97706', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 }}>Moyenne Générale</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                            <Text style={{ color: '#1e1b4b', fontSize: 40, fontWeight: '900' }}>{stats?.globalAverage}</Text>
                            <Text style={{ color: '#1e1b4b', fontSize: 14, fontWeight: 'bold', opacity: 0.4, marginLeft: 4 }}>/ 20</Text>
                        </View>
                    </View>
                </View>

                <View style={{ flex: 1, paddingHorizontal: 24 }}>
                    <Text style={{ color: '#1e1b4b', fontSize: 14, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 24, marginLeft: 8 }}>Détails par Matière</Text>

                    <FlatList
                        data={stats?.details || []}
                        keyExtractor={(item, index) => index.toString()}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        renderItem={({ item }) => (
                            <View style={{ backgroundColor: 'white', padding: 20, borderRadius: 32, borderWidth: 1, borderColor: '#f1f5f9', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, marginBottom: 16 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                    <View style={{ flex: 1, marginRight: 12 }}>
                                        <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 18, letterSpacing: -0.5 }}>{item.subjectName}</Text>
                                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginTop: 4 }}>Coef. {item.subjectCoef}</Text>
                                    </View>
                                    <View style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, backgroundColor: item.examsTaken ? '#eef2ff' : '#f8fafc', borderWidth: 1, borderColor: item.examsTaken ? '#e0e7ff' : 'transparent' }}>
                                        <Text style={{ fontWeight: '900', fontSize: 14, color: item.examsTaken ? '#1e1b4b' : '#cbd5e1' }}>
                                            {item.examsTaken ? `${item.average} / 20` : '-'}
                                        </Text>
                                    </View>
                                </View>
                                {item.examsTaken && (
                                    <View style={{ paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f8fafc', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5 }}>Total Pondéré</Text>
                                        <Text style={{ color: '#6366f1', fontWeight: 'bold', fontSize: 12 }}>{(item.average * item.subjectCoef).toFixed(2)} pts</Text>
                                    </View>
                                )}
                            </View>
                        )}
                        ListEmptyComponent={
                            <View style={{ marginTop: 40, alignItems: 'center' }}>
                                <Text style={{ color: '#94a3b8' }}>Aucune matière avec coefficient.</Text>
                            </View>
                        }
                    />

                    {/* PDF Export Button */}
                    <View style={{ position: 'absolute', bottom: 32, left: 24, right: 24 }}>
                        <TouchableOpacity
                            onPress={handleExportPdf}
                            disabled={exporting}
                            style={{ backgroundColor: '#1e1b4b', paddingVertical: 16, borderRadius: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 15 }}
                        >
                            {exporting ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <>
                                    <Text style={{ color: 'white', fontSize: 18, marginRight: 8 }}>📄</Text>
                                    <Text style={{ color: 'white', fontWeight: '900', fontSize: 12, textTransform: 'uppercase', letterSpacing: 2 }}>Télécharger le Bulletin (PDF)</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );
}
