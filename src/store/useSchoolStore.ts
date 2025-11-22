import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SchoolState {
    schoolName: string;
    teacherName: string;
    currentClassId: number | null;
    isAuthenticated: boolean;

    setSchoolName: (name: string) => void;
    setTeacherName: (name: string) => void;
    setCurrentClassId: (id: number | null) => void;
    login: () => void;
    logout: () => void;
}

export const useSchoolStore = create<SchoolState>()(
    persist(
        (set) => ({
            schoolName: 'C.E.S EXCELLENCE',
            teacherName: 'M. Enseignant',
            currentClassId: null,
            isAuthenticated: false,

            setSchoolName: (name) => set({ schoolName: name }),
            setTeacherName: (name) => set({ teacherName: name }),
            setCurrentClassId: (id) => set({ currentClassId: id }),
            login: () => set({ isAuthenticated: true }),
            logout: () => set({ isAuthenticated: false }),
        }),
        {
            name: 'school-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                schoolName: state.schoolName,
                teacherName: state.teacherName,
                isAuthenticated: state.isAuthenticated
            }), // Only persist these
        }
    )
);
