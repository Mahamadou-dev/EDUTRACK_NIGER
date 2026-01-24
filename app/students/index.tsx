import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SchoolService } from '@/services/SchoolService';
import { useSchoolStore } from '@/store/useSchoolStore';
import { Student, Class } from '@/db/schema';
import { ScreenHeader } from '@/components/common';

type StudentWithClass = Student & { className: string };

export default function AllStudentsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { teacher } = useSchoolStore();
    const [students, setStudents] = useState<StudentWithClass[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const loadStudents = async () => {
        if (!teacher) return;
        try {
            setLoading(true);
            const classes = await SchoolService.getClasses(teacher.id!);
            let allStudents: StudentWithClass[] = [];

            for (const cls of classes) {
                const classStudents = await SchoolService.getStudentsByClass(cls.id);
                const studentsWithClassName = classStudents.map(s => ({ ...s, className: cls.name }));
                allStudents = [...allStudents, ...studentsWithClassName];
            }

            setStudents(allStudents);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadStudents();
        }, [])
    );

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <View
            style={{ flex: 1, backgroundColor: '#1e1b4b', paddingTop: insets.top }}
        >
            <StatusBar style="light" />

            <ScreenHeader
                title="Tous les Élèves"
                subtitle={`${filteredStudents.length} élèves inscrits`}
                breadcrumbs={[
                    { label: 'Tableau de Bord', href: '/' },
                    { label: 'Élèves' }
                ]}
            />

            <View style={{ flex: 1, backgroundColor: '#fdfcfb', borderTopLeftRadius: 48, borderTopRightRadius: 48, marginTop: -16 }}>
                <View style={{ padding: 24 }}>

                    {/* Search Bar */}
                    <View style={{ marginBottom: 24 }}>
                        <TextInput
                            style={{ backgroundColor: 'rgba(30, 27, 75, 0.05)', padding: 16, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(30, 27, 75, 0.05)', fontWeight: '900', fontSize: 14 }}
                            placeholder="Rechercher par nom..."
                            placeholderTextColor="#94a3b8"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    <FlatList
                        data={filteredStudents}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => router.push({ pathname: '/students/bulletin', params: { studentId: item.id, classId: item.classId } })}
                                activeOpacity={0.7}
                                style={{ backgroundColor: 'white', borderWidth: 1, borderColor: '#f1f5f9', padding: 16, borderRadius: 28, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                    <View style={{ width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 16, backgroundColor: item.gender === 'F' ? '#fff1f2' : '#eff6ff' }}>
                                        <Text style={{ fontWeight: '900', fontSize: 18, color: item.gender === 'F' ? '#f43f5e' : '#3b82f6' }}>{item.name.charAt(0)}</Text>
                                    </View>
                                    <View>
                                        <Text style={{ color: '#1e1b4b', fontWeight: '900', fontSize: 16, letterSpacing: -0.5 }}>{item.name}</Text>
                                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1, marginTop: 4 }}>{item.className}</Text>
                                    </View>
                                </View>
                                <Text style={{ color: '#cbd5e1', fontSize: 20, fontWeight: 'bold' }}>→</Text>
                            </TouchableOpacity>
                        )}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={{ marginTop: 40, alignItems: 'center' }}>
                                <View style={{ backgroundColor: '#f8fafc', width: 80, height: 80, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                                    <Text style={{ fontSize: 40, opacity: 0.3 }}>👥</Text>
                                </View>
                                <Text style={{ color: '#1e1b4b', fontWeight: '900', letterSpacing: -0.5 }}>Aucun élève trouvé</Text>
                                <Text style={{ color: '#94a3b8', fontSize: 12, marginTop: 4, textAlign: 'center' }}>Essayez une autre recherche.</Text>
                            </View>
                        }
                        contentContainerStyle={{ paddingBottom: 100 }}
                    />
                </View>
            </View>
        </View>
    );
}
