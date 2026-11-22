import { Stack, useLocalSearchParams } from 'expo-router';

import { PantallaMapa } from '@/features/mapa/components/PantallaMapa';

/**
 * Mapa del campus. `?aula=A21` (desde una clase) o `?lugar=<id>`.
 */
export default function MapaScreen() {
  const { aula, lugar } = useLocalSearchParams<{ aula?: string; lugar?: string }>();
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <PantallaMapa aula={aula} lugar={lugar} />
    </>
  );
}
