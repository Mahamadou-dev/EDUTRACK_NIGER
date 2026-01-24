import { databases, account, DATABASE_ID, COLLECTIONS, ID, Query } from '@/config/appwrite';
import { SchoolService } from './SchoolService';
import SyncMappingService from './SyncMappingService';
import { Teacher, Class, Student, Subject, Exam, Grade } from '@/db/schema';
import NetInfo from '@react-native-community/netinfo';

/**
 * Service de Synchronisation Appwrite
 * Gère la sync bidirectionnelle entre SQLite local et Appwrite cloud
 */

interface SyncResult {
    success: boolean;
    syncedCount: number;
    errors: string[];
}

export const AppwriteSyncService = {
    /**
     * Vérifier la connexion internet
     */
    isOnline: async (): Promise<boolean> => {
        const state = await NetInfo.fetch();
        return state.isConnected ?? false;
    },

    /**
     * ==========================================
     * SYNC TEACHERS (Comptes Enseignants)
     * ==========================================
     */

    /**
     * Synchroniser un enseignant vers le cloud
     */
    syncTeacherToCloud: async (localTeacher: Teacher): Promise<{ success: boolean; appwriteId?: string; error?: string }> => {
        try {
            // Vérifier si déjà synchronisé
            const existingId = await SyncMappingService.getAppwriteId(localTeacher.id!, 'teacher');

            const teacherData = {
                localId: localTeacher.id!,
                fullName: localTeacher.fullName,
                phone: localTeacher.phone,
                passwordHash: localTeacher.password,
                city: localTeacher.city,
                commune: localTeacher.commune || '',
                establishmentType: localTeacher.establishmentType,
                establishmentName: localTeacher.establishmentName,
                createdAt: localTeacher.createdAt,
                lastSyncAt: new Date().toISOString(),
                isActive: true
            };

            let appwriteId: string;

            if (existingId) {
                // Mise à jour
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTIONS.TEACHERS,
                    existingId,
                    teacherData
                );
                appwriteId = existingId;
                console.log(`✅ Teacher updated in cloud: ${localTeacher.fullName}`);
            } else {
                // Création
                const response = await databases.createDocument(
                    DATABASE_ID,
                    COLLECTIONS.TEACHERS,
                    ID.unique(),
                    teacherData
                );
                appwriteId = response.$id;

                // Sauvegarder le mapping
                await SyncMappingService.saveMapping(localTeacher.id!, 'teacher', appwriteId);
                console.log(`✅ Teacher created in cloud: ${localTeacher.fullName}`);
            }

            return { success: true, appwriteId };
        } catch (error: any) {
            console.error('❌ Error syncing teacher:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * ==========================================
     * SYNC CLASSES
     * ==========================================
     */

    /**
     * Synchroniser une classe vers le cloud
     */
    syncClassToCloud: async (localClass: Class, teacherId: number): Promise<{ success: boolean; appwriteId?: string; error?: string }> => {
        try {
            // Récupérer l'ID Appwrite du teacher
            const teacherAppwriteId = await SyncMappingService.getAppwriteId(teacherId, 'teacher');
            if (!teacherAppwriteId) {
                return { success: false, error: 'Teacher not synced yet' };
            }

            const existingId = await SyncMappingService.getAppwriteId(localClass.id!, 'class');

            // Compter les élèves pour analytics
            const students = await SchoolService.getStudentsByClass(localClass.id!);

            const classData = {
                localId: localClass.id!,
                teacherId: teacherAppwriteId,
                name: localClass.name,
                level: localClass.level || '',
                year: localClass.year,
                studentCount: students.length,
                createdAt: localClass.createdAt,
                updatedAt: new Date().toISOString(),
                syncStatus: 'synced'
            };

            let appwriteId: string;

            if (existingId) {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTIONS.CLASSES,
                    existingId,
                    classData
                );
                appwriteId = existingId;
            } else {
                const response = await databases.createDocument(
                    DATABASE_ID,
                    COLLECTIONS.CLASSES,
                    ID.unique(),
                    classData
                );
                appwriteId = response.$id;
                await SyncMappingService.saveMapping(localClass.id!, 'class', appwriteId);
            }

            console.log(`✅ Class synced: ${localClass.name}`);
            return { success: true, appwriteId };
        } catch (error: any) {
            console.error('❌ Error syncing class:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * ==========================================
     * SYNC STUDENTS
     * ==========================================
     */

    /**
     * Synchroniser un élève vers le cloud
     */
    syncStudentToCloud: async (localStudent: Student, classId: number, teacherId: number): Promise<{ success: boolean; appwriteId?: string; error?: string }> => {
        try {
            const classAppwriteId = await SyncMappingService.getAppwriteId(classId, 'class');
            const teacherAppwriteId = await SyncMappingService.getAppwriteId(teacherId, 'teacher');

            if (!classAppwriteId || !teacherAppwriteId) {
                return { success: false, error: 'Class or Teacher not synced yet' };
            }

            const existingId = await SyncMappingService.getAppwriteId(localStudent.id!, 'student');

            const studentData = {
                localId: localStudent.id!,
                classId: classAppwriteId,
                teacherId: teacherAppwriteId,
                name: localStudent.name,
                gender: localStudent.gender,
                dob: localStudent.dob || '',
                parentContact: localStudent.parentContact || '',
                createdAt: localStudent.createdAt,
                updatedAt: new Date().toISOString()
            };

            let appwriteId: string;

            if (existingId) {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTIONS.STUDENTS,
                    existingId,
                    studentData
                );
                appwriteId = existingId;
            } else {
                const response = await databases.createDocument(
                    DATABASE_ID,
                    COLLECTIONS.STUDENTS,
                    ID.unique(),
                    studentData
                );
                appwriteId = response.$id;
                await SyncMappingService.saveMapping(localStudent.id!, 'student', appwriteId);
            }

            console.log(`✅ Student synced: ${localStudent.name}`);
            return { success: true, appwriteId };
        } catch (error: any) {
            console.error('❌ Error syncing student:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * ==========================================
     * SYNC ALL DATA FOR A TEACHER
     * ==========================================
     */

    /**
     * Synchroniser toutes les données d'un enseignant
     */
    syncAllTeacherData: async (teacher: Teacher): Promise<SyncResult> => {
        const errors: string[] = [];
        let syncedCount = 0;

        try {
            // 1. Sync Teacher
            const teacherResult = await AppwriteSyncService.syncTeacherToCloud(teacher);
            if (teacherResult.success) {
                syncedCount++;
            } else {
                errors.push(`Teacher: ${teacherResult.error}`);
                return { success: false, syncedCount, errors };
            }

            // 2. Sync Classes
            const classes = await SchoolService.getClasses(teacher.id!);
            for (const cls of classes) {
                const classResult = await AppwriteSyncService.syncClassToCloud(cls, teacher.id!);
                if (classResult.success) {
                    syncedCount++;

                    // 3. Sync Students for this class
                    const students = await SchoolService.getStudentsByClass(cls.id!);
                    for (const student of students) {
                        const studentResult = await AppwriteSyncService.syncStudentToCloud(student, cls.id!, teacher.id!);
                        if (studentResult.success) {
                            syncedCount++;
                        } else {
                            errors.push(`Student ${student.name}: ${studentResult.error}`);
                        }
                    }

                    // 4. Sync Subjects for this class
                    const subjects = await SchoolService.getSubjectsByClass(cls.id!);
                    for (const subject of subjects) {
                        const subjectResult = await AppwriteSyncService.syncSubjectToCloud(subject, cls.id!, teacher.id!);
                        if (subjectResult.success) {
                            syncedCount++;

                            // 5. Sync Exams for this subject
                            const exams = await SchoolService.getExamsBySubject(subject.id!);
                            for (const exam of exams) {
                                const examResult = await AppwriteSyncService.syncExamToCloud(exam, subject.id!, cls.id!, teacher.id!);
                                if (examResult.success) {
                                    syncedCount++;

                                    // 6. Sync Grades for this exam
                                    const grades = await SchoolService.getGradesByExam(exam.id!);
                                    for (const grade of grades) {
                                        const gradeResult = await AppwriteSyncService.syncGradeToCloud(grade, exam.id!, grade.studentId, cls.id!, teacher.id!);
                                        if (gradeResult.success) {
                                            syncedCount++;
                                        } else {
                                            errors.push(`Grade for student ${grade.studentId}: ${gradeResult.error}`);
                                        }
                                    }
                                } else {
                                    errors.push(`Exam ${exam.name}: ${examResult.error}`);
                                }
                            }
                        } else {
                            errors.push(`Subject ${subject.name}: ${subjectResult.error}`);
                        }
                    }
                } else {
                    errors.push(`Class ${cls.name}: ${classResult.error}`);
                }
            }

            return { success: errors.length === 0, syncedCount, errors };
        } catch (error: any) {
            errors.push(`Global error: ${error.message}`);
            return { success: false, syncedCount, errors };
        }
    },

    /**
     * Synchroniser une matière vers le cloud
     */
    syncSubjectToCloud: async (localSubject: Subject, classId: number, teacherId: number): Promise<{ success: boolean; appwriteId?: string; error?: string }> => {
        try {
            const classAppwriteId = await SyncMappingService.getAppwriteId(classId, 'class');
            const teacherAppwriteId = await SyncMappingService.getAppwriteId(teacherId, 'teacher');

            if (!classAppwriteId || !teacherAppwriteId) {
                return { success: false, error: 'Class or Teacher not synced yet' };
            }

            const existingId = await SyncMappingService.getAppwriteId(localSubject.id!, 'subject');

            const subjectData = {
                localId: localSubject.id!,
                classId: classAppwriteId,
                teacherId: teacherAppwriteId,
                name: localSubject.name,
                coefficient: localSubject.coefficient,
                createdAt: new Date().toISOString()
            };

            let appwriteId: string;

            if (existingId) {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTIONS.SUBJECTS,
                    existingId,
                    subjectData
                );
                appwriteId = existingId;
            } else {
                const response = await databases.createDocument(
                    DATABASE_ID,
                    COLLECTIONS.SUBJECTS,
                    ID.unique(),
                    subjectData
                );
                appwriteId = response.$id;
                await SyncMappingService.saveMapping(localSubject.id!, 'subject', appwriteId);
            }

            console.log(`✅ Subject synced: ${localSubject.name}`);
            return { success: true, appwriteId };
        } catch (error: any) {
            console.error('❌ Error syncing subject:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Synchroniser un examen vers le cloud
     */
    syncExamToCloud: async (localExam: Exam, subjectId: number, classId: number, teacherId: number): Promise<{ success: boolean; appwriteId?: string; error?: string }> => {
        try {
            const subjectAppwriteId = await SyncMappingService.getAppwriteId(subjectId, 'subject');
            const classAppwriteId = await SyncMappingService.getAppwriteId(classId, 'class');
            const teacherAppwriteId = await SyncMappingService.getAppwriteId(teacherId, 'teacher');

            if (!subjectAppwriteId || !classAppwriteId || !teacherAppwriteId) {
                return { success: false, error: 'Dependency not synced yet' };
            }

            const existingId = await SyncMappingService.getAppwriteId(localExam.id!, 'exam');

            const examData = {
                localId: localExam.id!,
                subjectId: subjectAppwriteId,
                classId: classAppwriteId,
                teacherId: teacherAppwriteId,
                name: localExam.name,
                date: localExam.date,
                maxScore: localExam.maxScore,
                coefficient: localExam.coefficient,
                type: localExam.type,
                createdAt: (localExam as any).createdAt || new Date().toISOString()
            };

            let appwriteId: string;

            if (existingId) {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTIONS.EXAMS,
                    existingId,
                    examData
                );
                appwriteId = existingId;
            } else {
                const response = await databases.createDocument(
                    DATABASE_ID,
                    COLLECTIONS.EXAMS,
                    ID.unique(),
                    examData
                );
                appwriteId = response.$id;
                await SyncMappingService.saveMapping(localExam.id!, 'exam', appwriteId);
            }

            console.log(`✅ Exam synced: ${localExam.name}`);
            return { success: true, appwriteId };
        } catch (error: any) {
            console.error('❌ Error syncing exam:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Synchroniser une note vers le cloud
     */
    syncGradeToCloud: async (localGrade: Grade, examId: number, studentId: number, classId: number, teacherId: number): Promise<{ success: boolean; appwriteId?: string; error?: string }> => {
        try {
            const examAppwriteId = await SyncMappingService.getAppwriteId(examId, 'exam');
            const studentAppwriteId = await SyncMappingService.getAppwriteId(studentId, 'student');
            const classAppwriteId = await SyncMappingService.getAppwriteId(classId, 'class');
            const teacherAppwriteId = await SyncMappingService.getAppwriteId(teacherId, 'teacher');

            if (!examAppwriteId || !studentAppwriteId || !classAppwriteId || !teacherAppwriteId) {
                return { success: false, error: 'Dependency not synced yet' };
            }

            const existingId = await SyncMappingService.getAppwriteId(localGrade.id!, 'grade');

            const gradeData = {
                localId: localGrade.id!,
                examId: examAppwriteId,
                studentId: studentAppwriteId,
                classId: classAppwriteId,
                teacherId: teacherAppwriteId,
                value: localGrade.value,
                comment: localGrade.comment || '',
                createdAt: (localGrade as any).createdAt || new Date().toISOString(),
                updatedAt: (localGrade as any).updatedAt || new Date().toISOString()
            };

            let appwriteId: string;

            if (existingId) {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTIONS.GRADES,
                    existingId,
                    gradeData
                );
                appwriteId = existingId;
            } else {
                const response = await databases.createDocument(
                    DATABASE_ID,
                    COLLECTIONS.GRADES,
                    ID.unique(),
                    gradeData
                );
                appwriteId = response.$id;
                await SyncMappingService.saveMapping(localGrade.id!, 'grade', appwriteId);
            }

            console.log(`✅ Grade synced for student ${studentId}`);
            return { success: true, appwriteId };
        } catch (error: any) {
            console.error('❌ Error syncing grade:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * ==========================================
     * ANALYTICS & REPORTING
     * ==========================================
     */

    /**
     * Récupérer les statistiques globales
     */
    getGlobalStats: async (): Promise<any> => {
        try {
            const teachersCount = await databases.listDocuments(DATABASE_ID, COLLECTIONS.TEACHERS);
            const classesCount = await databases.listDocuments(DATABASE_ID, COLLECTIONS.CLASSES);
            const studentsCount = await databases.listDocuments(DATABASE_ID, COLLECTIONS.STUDENTS);

            return {
                totalTeachers: teachersCount.total,
                totalClasses: classesCount.total,
                totalStudents: studentsCount.total,
                lastUpdated: new Date().toISOString()
            };
        } catch (error: any) {
            console.error('❌ Error fetching global stats:', error);
            return null;
        }
    }
};

export default AppwriteSyncService;
