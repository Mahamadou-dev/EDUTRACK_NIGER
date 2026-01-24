import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { useSchoolStore } from '@/store';
import { initDb } from '@/db/client';
import { View, ActivityIndicator } from 'react-native';
import './global.css';

export default function Layout() {
  const { isAuthenticated } = useSchoolStore();
  const segments = useSegments();
  const router = useRouter();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    async function setup() {
      try {
        await initDb();
      } catch (error) {
        console.error("Critical failure during DB initialization", error);
      } finally {
        setIsInitialized(true);
      }
    }
    setup();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/auth/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/');
    }
  }, [isAuthenticated, segments, isInitialized]);

  if (!isInitialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1e1b4b' }}>
        <ActivityIndicator color="#f59e0b" size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#fdfcfb' },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Tableau de Bord',
            headerLargeTitle: true,
          }}
        />

        <Stack.Screen
          name="auth/signup"
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="auth/verify"
          options={{ headerShown: false }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
