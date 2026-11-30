import { ApiError } from '@fitfridge/api-client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { colors } from '@/components/ui';
import { SessionProvider } from '@/lib/session';

export default function RootLayout() {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
          },
        },
      }),
  );

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={client}>
        <SessionProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.text },
              headerTintColor: '#fff',
              headerBackTitle: 'Retour',
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ title: 'Connexion' }} />
            <Stack.Screen name="register" options={{ title: 'Créer un compte' }} />
            <Stack.Screen name="recipe/[id]" options={{ title: 'Recette' }} />
            <Stack.Screen name="scan" options={{ title: 'Scanner un produit' }} />
            <Stack.Screen name="capture" options={{ title: 'Ajouter des aliments' }} />
          </Stack>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
