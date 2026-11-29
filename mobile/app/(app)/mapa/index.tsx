import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { Platform } from 'react-native';

import { PantallaMapa } from '@/features/mapa/components/PantallaMapa';

/**
 * Mapa del campus, exclusivo de la app móvil. `?aula=A21` (desde una clase)
 * o `?lugar=<id>`. En web la ruta no se monta: rebota al inicio y la
 * compuerta del root decide el destino real por rol (/gestion, /admin o la
 * pantalla "solo móvil").
 */
export default function MapaScreen() {
  const { aula, lugar } = useLocalSearchParams<{ aula?: string; lugar?: string }>();
  if (Platform.OS === 'web') return <Redirect href="/" />;
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <PantallaMapa aula={aula} lugar={lugar} />
    </>
  );
}
