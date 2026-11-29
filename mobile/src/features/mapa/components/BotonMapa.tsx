import { Platform, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { MapTrifoldIcon } from 'phosphor-react-native';

import { hrefMapa } from '@/shared/lib/mapa';
import { colors } from '@/shared/ui';

/**
 * Acceso al mapa desde la BarraInstitucional, gemelo visual de la campana
 * compacta (zona 44×44, icono blanco 20 sobre el azul de marca).
 * Es exclusivo de la app móvil: en el cliente web no se pinta (el mapa no
 * forma parte de la consola de staff).
 */
export function BotonMapa() {
  if (Platform.OS === 'web') return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Mapa del campus"
      onPress={() => router.push(hrefMapa())}
      hitSlop={8}
      style={estilos.zona}>
      <MapTrifoldIcon size={19} color={colors.text.onPrimary} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  zona: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
