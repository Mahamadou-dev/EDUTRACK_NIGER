import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import { useSchoolStore } from '@/store';
import './global.css';

export default function Layout() {
  const { isAuthenticated } = useSchoolStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup = segments[0] === 'auth';

    if (!isAuthenticated && !inAuthGroup) {
      router.replace('/auth/login');
    } else if (isAuthenticated && inAuthGroup) {
      router.replace('/');
    }
  }, [isAuthenticated, segments]);

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#f3f4f6' },
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#f3f4f6' },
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
          name="auth/login"
          options={{ headerShown: false }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
