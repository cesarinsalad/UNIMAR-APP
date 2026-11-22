import { StyleSheet } from 'react-native';

import { SkeletonFila, SkeletonGroup } from '@/shared/ui/skeletons';
import { spacing } from '@/shared/ui/theme';

/** Silueta de la lista de adjuntos: glifo + nombre + tipo. */
export function SkeletonAdjuntos({ filas = 2 }: { filas?: number }) {
  return (
    <SkeletonGroup label="Cargando adjuntos" style={estilos.lista}>
      {Array.from({ length: Math.max(1, filas) }, (_, indice) => (
        <SkeletonFila
          key={indice}
          icono="cuadrado"
          tamanoIcono={40}
          lineas={2}
        />
      ))}
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  lista: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
