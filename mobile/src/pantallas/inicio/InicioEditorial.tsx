import { useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowRightIcon, MegaphoneIcon } from 'phosphor-react-native';

import { useComunicadosFeed } from '@/features/comunicaciones/hooks/useComunicadosFeed';
import { useUltimoComunicadoPublicado } from '@/features/comunicaciones/hooks/useUltimoComunicadoPublicado';
import { NoticiaCard } from '@/features/comunicaciones/components/NoticiaCard';
import { ModalEstadisticasComunicado } from '@/features/comunicaciones/components/ModalEstadisticasComunicado';
import { SkeletonNoticiasCarrusel } from '@/features/comunicaciones/components/SkeletonNoticiasCarrusel';
import type { Comunicado } from '@/features/comunicaciones/types';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { aplanarPaginas } from '@/shared/lib/paginar';
import { useRefrescarQueries } from '@/shared/lib/useRefrescarQueries';
import {
  Card,
  EmptyState,
  HeaderTab,
  PressableScale,
  SectionHeader,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  layout,
  spacing,
} from '@/shared/ui';
import {
  SkeletonImpactoPublicacion,
  TarjetaImpactoPublicacion,
} from './TarjetaImpactoPublicacion';

const MAX_NOTICIAS = 5;

/**
 * Portada de COMUNICADOR/ADMIN: bienvenida, impacto de su última publicación
 * y lo que está pasando en la comunidad. Los eventos viven en su propia
 * sección; la consola operativa sigue en /gestion.
 */
export function InicioEditorial() {
  const insets = useSafeAreaInsets();
  const usuario = useSesionStore((s) => s.usuario);
  const { refrescando, refrescar } = useRefrescarQueries();
  const publicacion = useUltimoComunicadoPublicado(usuario?.id ?? null);
  const feed = useComunicadosFeed();
  const [estadisticasAbiertas, setEstadisticasAbiertas] = useState<
    Pick<Comunicado, 'id' | 'titulo'> | null
  >(null);
  const ultimaPublicacion = publicacion.data;

  const nombre = usuario?.nombre.trim().split(/\s+/)[0] ?? '';
  const saludo = nombre
    ? `Hola ${nombre}, esto es lo que está pasando en tu comunidad.`
    : 'Hola, esto es lo que está pasando en tu comunidad.';

  const noticias = useMemo(() => {
    if (!feed.data) return [];
    return aplanarPaginas(feed.data.pages)
      .filter((comunicado) => comunicado.id !== ultimaPublicacion?.id)
      .slice(0, MAX_NOTICIAS);
  }, [feed.data, ultimaPublicacion?.id]);

  function abrirPublicacion(comunicado: Comunicado) {
    router.push(`/comunicados/${comunicado.id}` as never);
  }

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          {
            paddingTop: spacing.lg,
            paddingBottom: insets.bottom + layout.bottomTabInset + spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => void refrescar([['comunicados']])}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        <View style={estilos.bienvenida}>
          <HeaderTab titulo="Inicio" />
          <ThemedText variant="body" tone="secondary">
            {saludo}
          </ThemedText>
        </View>

        <View style={estilos.seccion}>
          {publicacion.isPending ? (
            <SkeletonImpactoPublicacion />
          ) : publicacion.isError ? (
            <View style={estilos.errorBloque}>
              <ThemedText variant="bodySm" weight="semibold">
                No se pudo cargar tu última publicación.
              </ThemedText>
              <ThemedButton
                title="Reintentar"
                variant="tonal"
                size="sm"
                onPress={() => void publicacion.refetch()}
              />
            </View>
          ) : ultimaPublicacion ? (
            <TarjetaImpactoPublicacion
              publicacion={ultimaPublicacion}
              onAbrirPublicacion={() => abrirPublicacion(ultimaPublicacion)}
              onAbrirEstadisticas={() =>
                setEstadisticasAbiertas({
                  id: ultimaPublicacion.id,
                  titulo: ultimaPublicacion.titulo,
                })
              }
            />
          ) : (
            <Card>
              <EmptyState
                icon={
                  <MegaphoneIcon
                    size={30}
                    color={colors.brand.primary}
                    weight="duotone"
                  />
                }
                title="Tu primera publicación empieza aquí"
                message="Cuando publiques un comunicado, verás aquí cuántas personas de tu comunidad lo leyeron."
                action={
                  <ThemedButton
                    title="Crear comunicado"
                    size="sm"
                    onPress={() => router.push('/comunicados/nuevo' as never)}
                  />
                }
              />
            </Card>
          )}
        </View>

        <View style={estilos.seccion}>
          <SectionHeader
            title="Noticias para ti"
            action={
              <EnlaceSeccion
                etiqueta="Ver todas"
                descripcion="Ver todas las noticias"
                onPress={() => router.push('/comunicados' as never)}
              />
            }
          />
          {feed.isPending ? (
            <SkeletonNoticiasCarrusel />
          ) : feed.isError ? (
            <View style={estilos.errorBloque}>
              <ThemedText variant="bodySm" weight="semibold">
                No se pudieron cargar las noticias.
              </ThemedText>
              <ThemedButton
                title="Reintentar"
                variant="tonal"
                size="sm"
                onPress={() => void feed.refetch()}
              />
            </View>
          ) : noticias.length === 0 ? (
            <EmptyState
              title="Sin novedades por ahora"
              message="Cuando la comunidad publique algo para tu audiencia, aparecerá aquí."
            />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[estilos.noticias, { paddingRight: spacing.lg }]}>
              {noticias.map((comunicado) => (
                <NoticiaCard key={comunicado.id} comunicado={comunicado} />
              ))}
            </ScrollView>
          )}
        </View>
      </ScrollView>

      <ModalEstadisticasComunicado
        comunicado={estadisticasAbiertas}
        onCerrar={() => setEstadisticasAbiertas(null)}
      />
    </ThemedView>
  );
}

function EnlaceSeccion({
  etiqueta,
  descripcion,
  onPress,
}: {
  etiqueta: string;
  descripcion: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={descripcion}
      hitSlop={12}
      onPress={onPress}>
      <View style={estilos.enlaceFila}>
        <ThemedText variant="bodySm" weight="semibold" style={estilos.enlace}>
          {etiqueta}
        </ThemedText>
        <ArrowRightIcon size={14} color={colors.brand.primary} weight="bold" />
      </View>
    </PressableScale>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.bg.canvas },
  scroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  bienvenida: { gap: spacing.xs },
  seccion: { gap: spacing.md },
  noticias: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  errorBloque: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  enlace: { color: colors.brand.primary },
  enlaceFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
