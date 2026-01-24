import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Teacher } from '@/db/schema';

interface SchoolState {
    teacher: Teacher | null;
    isAuthenticated: boolean;
    currentClassId: number | null; // For UI navigation state

    setTeacher: (teacher: Teacher) => void;
    setAuthenticated: (value: boolean) => void;
    updateTeacher: (updates: Partial<Teacher>) => void;
    setCurrentClassId: (id: number | null) => void;
    login: (teacher: Teacher) => void;
    logout: () => void;
}

export const useSchoolStore = create<SchoolState>()(
    persist(
        (set) => ({
            teacher: null,
            isAuthenticated: false,
            currentClassId: null,

            setTeacher: (teacher) => set({ teacher }),
            setAuthenticated: (value) => set({ isAuthenticated: value }),
            updateTeacher: (updates) => set((state) => ({
                teacher: state.teacher ? { ...state.teacher, ...updates } : null
            })),
            setCurrentClassId: (id) => set({ currentClassId: id }),
            login: (teacher) => set({ teacher, isAuthenticated: true }),
            logout: () => set({ teacher: null, isAuthenticated: false, currentClassId: null }),
        }),
        {
            name: 'edutrack-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                teacher: state.teacher,
                isAuthenticated: state.isAuthenticated
            }),
        }
    )
);
