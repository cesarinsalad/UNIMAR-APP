import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/shared/ui';
import { HeaderTab, ThemedView } from '@/shared/ui';
import {
  agruparHistoriasPorAno,
  particionarMaterias,
} from '@/features/academico/helpers';
import { useMaterias } from '@/features/academico/hooks/useMaterias';
import {
  SelectorSeccionClases,
  seccionClasesDesdeParam,
  type SeccionClases,
} from '@/features/academico/components/SelectorSeccionClases';
import { SeccionHorario } from '@/features/academico/components/SeccionHorario';
import { SeccionNotas } from '@/features/academico/components/SeccionNotas';
import { SeccionCalculadora } from '@/features/academico/components/SeccionCalculadora';

/**
 * Tab Clases: shell de 3 secciones intercambiables (Horario · Notas ·
 * Calculadora) bajo el HeaderTab y un selector superior segmentado.
 * Una sola query de materias alimenta Horario y Notas.
 */
export default function AcademicoScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { seccion: seccionParam } = useLocalSearchParams<{ seccion?: string }>();
  const [seccion, setSeccion] = useState<SeccionClases>(() =>
    seccionClasesDesdeParam(seccionParam ? String(seccionParam) : undefined),
  );

  useEffect(() => {
    if (seccionParam) {
      setSeccion(seccionClasesDesdeParam(String(seccionParam)));
    }
  }, [seccionParam]);

  // Sincroniza la URL con la sección activa: así "Ver horario" desde Inicio
  // fuerza Horario incluso si la tab Clases ya estaba montada en otra sección.
  function seleccionarSeccion(nueva: SeccionClases) {
    setSeccion(nueva);
    router.setParams({ seccion: nueva });
  }

  const materias = useMaterias();
  const errorSinDatos = materias.isError && !materias.data;

  const particion = useMemo(
    () => particionarMaterias(materias.data ?? []),
    [materias.data],
  );
  const gruposPorAno = useMemo(
    () => agruparHistoriasPorAno(particion.historicas),
    [particion.historicas],
  );

  const paddingBottom = insets.bottom + layout.bottomTabInset + spacing.lg;
  const refrescar = () => {
    void materias.refetch();
  };

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <View style={estilos.cabecera}>
        <HeaderTab titulo="Clases" />
        <SelectorSeccionClases seccion={seccion} onSelect={seleccionarSeccion} />
      </View>

      <View style={estilos.contenido}>
        {seccion === 'horario' ? (
          <SeccionHorario
            actuales={particion.actuales}
            isPending={materias.isPending}
            isError={errorSinDatos}
            isRefetching={materias.isRefetching}
            onRefetch={refrescar}
            paddingBottom={paddingBottom}
          />
        ) : seccion === 'notas' ? (
          <SeccionNotas
            particion={particion}
            gruposPorAno={gruposPorAno}
            isPending={materias.isPending}
            isError={errorSinDatos}
            isRefetching={materias.isRefetching}
            onRefetch={refrescar}
            paddingBottom={paddingBottom}
          />
        ) : (
          <SeccionCalculadora paddingBottom={paddingBottom} />
        )}
      </View>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  cabecera: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  contenido: {
    flex: 1,
  },
});
