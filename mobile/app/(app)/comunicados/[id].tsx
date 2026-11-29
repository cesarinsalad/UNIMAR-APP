import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ArrowLeft, ShareNetwork as ShareIcon } from 'phosphor-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { CuerpoMarkdown } from '@/features/comunicaciones/components/CuerpoMarkdown';
import { ImagenPortada } from '@/features/comunicaciones/components/ImagenPortada';
import { SeccionAdjuntos } from '@/features/comunicaciones/components/SeccionAdjuntos';
import { SeccionInteres } from '@/features/comunicaciones/components/SeccionInteres';
import { SkeletonComunicadoDetalle } from '@/features/comunicaciones/components/SkeletonComunicadoDetalle';
import { estadoCargaPortada } from '@/features/comunicaciones/helpers';
import {
  etiquetaLecturas,
  puedeVerEstadisticas,
  useEstadisticas,
} from '@/features/comunicaciones/hooks/estadisticas';
import { useComunicadoDetalle } from '@/features/comunicaciones/hooks/useComunicadoDetalle';
import { usePortada } from '@/features/comunicaciones/hooks/usePortada';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import type { Comunicado } from '@/features/comunicaciones/types';
import { ApiError } from '@/shared/api/axios';
import { volverA } from '@/shared/lib/navegacion';
import { haceRelativo, minutosLectura } from '@/shared/lib/tiempo';
import { colors, elevation, layout, radius, spacing } from '@/shared/ui';
import { EstadoCentrado, ThemedText, ThemedView } from '@/shared/ui';
import { Skeleton, SkeletonGroup } from '@/shared/ui';

const FORMATO_FECHA_LARGA = new Intl.DateTimeFormat('es-VE', {
  dateStyle: 'long',
  timeStyle: 'short',
});

/**
 * Origen del detalle sin historial: el feed en nativo y la consola en web
 * (la compuerta del staff rebotaría el feed a /gestion).
 */
const ORIGEN_DETALLE: Parameters<typeof volverA>[0] =
  Platform.OS === 'web' ? '/gestion?seccion=comunicados' : '/comunicados';

/**
 * El detalle es exclusivamente de lectura. Todas las transiciones
 * editoriales viven en el menú de tres puntos del listado de Gestión.
 */
export default function ComunicadoDetalleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useComunicadoDetalle(id);

  return (
    <ThemedView variant="base" style={estilos.container}>
      {/* Header propio tipo lector (back + share flotantes); título en contenido. */}
      <Stack.Screen options={{ headerShown: false }} />

      {query.isPending ? (
        <View style={estilos.esqueleto}>
          <SkeletonComunicadoDetalle />
        </View>
      ) : query.isError ? (
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold">
            {query.error instanceof ApiError && query.error.status === 404
              ? 'Esta publicación ya no está disponible.'
              : 'No se pudo cargar la publicación.'}
          </ThemedText>
        </EstadoCentrado>
      ) : query.data ? (
        <DetalleLector comunicado={query.data} comunicadoId={id} />
      ) : null}
    </ThemedView>
  );
}

/** Botón circular blanco (back/share) flotante sobre el contenido. */
function BotonCircular({
  onPress,
  label,
  children,
}: {
  onPress: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [estilos.circulo, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

/** Chip "N lecturas" — texto gris; solo autor o ADMIN. */
function VerLecturas({
  comunicado,
  comunicadoId,
}: {
  comunicado: Comunicado;
  comunicadoId: string;
}) {
  const usuario = useSesionStore((s) => s.usuario);
  const stats = useEstadisticas(
    comunicadoId,
    puedeVerEstadisticas(
      usuario?.rol ?? null,
      comunicado.autorId === usuario?.id,
      comunicado.decanatoIds,
      usuario?.decanato_id ?? null,
      comunicado.tipo,
    ),
  );

  if (!stats.data) return null;

  return (
    <ThemedText variant="caption" tone="tertiary">
      {etiquetaLecturas(stats.data.lecturas)}
    </ThemedText>
  );
}

/**
 * Detalle tipo lector (Figma): portada 3:2 con pie opcional sobre
 * gradiente; badge de categoría; título headline; tarjeta de autor con
 * lecturas; divisor sutil; cuerpo Markdown; adjuntos; footer de publicación.
 * Sin acciones editoriales: publicar, archivar, desarchivar, editar, etc.
 * se ejecutan únicamente desde el menú del listado de Gestión.
 */
function DetalleLector({
  comunicado,
  comunicadoId,
}: {
  comunicado: Comunicado;
  comunicadoId: string;
}) {
  const usuario = useSesionStore((s) => s.usuario);
  const veGestion =
    usuario?.rol === 'ADMIN' ||
    (usuario?.rol === 'COMUNICADOR' && comunicado.autorId === usuario.id);

  return (
    <View style={estilos.flex}>
      <View style={[estilos.filaBotones, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={() => volverA(ORIGEN_DETALLE)}>
          <ArrowLeft size={20} color={colors.brand.primary} weight="bold" />
        </BotonCircular>
        <BotonCircular
          label={`Compartir: ${comunicado.titulo}`}
          onPress={() => {
            void Share.share({
              message: `${comunicado.titulo} — unimarapp://comunicados/${comunicadoId}`,
            });
          }}>
          <ShareIcon size={20} color={colors.brand.primary} weight="fill" />
        </BotonCircular>
      </View>

      <ScrollView
        contentContainerStyle={estilos.scroll}
        showsVerticalScrollIndicator={false}>
        {/* ── Portada con pie sobre gradiente ── */}
        {comunicado.imagenPath ? (
          <PortadaDetalle comunicadoId={comunicadoId} pie={comunicado.imagenPie} />
        ) : null}

        <View style={estilos.contenido}>
          <ThemedText variant="headline" weight="bold">
            {comunicado.titulo}
          </ThemedText>

          <TarjetaAutor comunicado={comunicado} comunicadoId={comunicadoId} />

          {veGestion && comunicado.motivoRechazo ? (
            <ThemedView variant="card" style={estilos.motivoBox}>
              <ThemedText variant="caption" weight="semibold" style={estilos.motivoTitulo}>
                Motivo del rechazo
              </ThemedText>
              <ThemedText variant="body" tone="secondary">
                {comunicado.motivoRechazo}
              </ThemedText>
            </ThemedView>
          ) : null}

          <Divisor />
          <CuerpoMarkdown cuerpo={comunicado.cuerpo} />
          {/* Adjuntos en modo LISTA: agregar/quitar archivos es canal de
              edición, exclusivo de la consola de gestión — el detalle solo
              lista y abre (SeccionAdjuntos conserva su API para la futura
              consola, que pasará puedeEditar=true). */}
          <SeccionAdjuntos
            comunicadoId={comunicado.id}
            portadaPath={comunicado.imagenPath}
            puedeEditar={false}
          />

          {/* Confirmación positiva opcional del lector. Solo en publicaciones
              PUBLICADAS y nunca para el propio autor (su fila ensuciaría la
              métrica); la segunda barrera es la RLS del BFF. */}
          {comunicado.estado === 'PUBLICADO' && usuario?.id !== comunicado.autorId ? (
            <SeccionInteres
              comunicadoId={comunicadoId}
              marcado={comunicado.interesMarcado === true}
            />
          ) : null}

          <View style={estilos.footer}>
            <ThemedText variant="caption" tone="tertiary">
              {comunicado.publicadoAt
                ? `Publicado el ${FORMATO_FECHA_LARGA.format(new Date(comunicado.publicadoAt))}`
                : null}
            </ThemedText>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/** Avatar azul con inicial, nombre autor, hace + lectura + lecturas. */
function TarjetaAutor({
  comunicado,
  comunicadoId,
}: {
  comunicado: Comunicado;
  comunicadoId: string;
}) {
  const inicial = (comunicado.autorNombre.charAt(0) ?? '?').toUpperCase();

  return (
    <View style={estilos.autor}>
      <ThemedView style={estilos.avatar}>
        <ThemedText variant="body" weight="bold" tone="onPrimary">
          {inicial === '' ? '?' : inicial}
        </ThemedText>
      </ThemedView>
      <View style={estilos.autorTextos}>
        <ThemedText variant="bodySm" weight="semibold" numberOfLines={1}>
          {comunicado.autorNombre}
        </ThemedText>
        <View style={estilos.autorMeta}>
          <ThemedText variant="caption" tone="tertiary" numberOfLines={1}>
            {`${haceRelativo(comunicado.publicadoAt ?? comunicado.createdAt)} · ${minutosLectura(comunicado.cuerpo)} min de lectura`}
          </ThemedText>
          <VerLecturas comunicado={comunicado} comunicadoId={comunicadoId} />
        </View>
      </View>
    </View>
  );
}

/** Línea sutil de separación (nunca dura: royal). */
function Divisor() {
  return <View style={estilos.divisor} />;
}

/** Portada 3:2 en el detalle (URL firmada cache id; pie sobre gradiente). */
function PortadaDetalle({ comunicadoId, pie }: { comunicadoId: string; pie: string | null }) {
  const portada = usePortada(comunicadoId, true);
  const [falloCarga, setFalloCarga] = useState(false);

  useEffect(() => {
    setFalloCarga(false);
  }, [portada.url]);

  const estado = estadoCargaPortada({
    url: portada.url,
    cargando: portada.cargando,
    fallo: falloCarga || Boolean(portada.error),
  });

  if (estado === 'cargando') {
    return (
      <SkeletonGroup label="Cargando portada del comunicado">
        <Skeleton testID="portada-skeleton" style={estilos.portadaDetalle} />
      </SkeletonGroup>
    );
  }
  if (estado !== 'imagen' || !portada.url) return null;
  return (
    <View style={estilos.portadaWrap}>
      <ImagenPortada
        url={portada.url}
        style={estilos.portadaDetalle}
        onError={() => setFalloCarga(true)}>
        {pie ? (
          <>
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.65)']}
              style={estilos.pieGradiente}
            />
            <ThemedText variant="caption" style={estilos.pieTexto} numberOfLines={2}>
              {pie}
            </ThemedText>
          </>
        ) : null}
      </ImagenPortada>
    </View>
  );
}

const estilos = StyleSheet.create({
  portadaWrap: {
    position: 'relative',
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  // Recorte 3:2, el contrato de la portada (editor y NoticiaCard): el
  // detalle era el outlier (4:3) y mostraba la misma imagen con otro
  // encuadre que el resto del sistema.
  portadaDetalle: {
    width: '100%',
    aspectRatio: 3 / 2,
    borderRadius: radius.card,
    backgroundColor: colors.brand.surfaceBlue,
  },
  pieGradiente: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '30%',
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  pieTexto: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.sm,
    color: colors.bg.surface,
    opacity: 0.9,
  },
  container: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  flex: { flex: 1 },
  filaBotones: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    zIndex: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  circulo: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.md,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: 64,
    paddingBottom: layout.bottomTabInset,
    gap: spacing.lg,
  },
  esqueleto: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: 64,
  },
  // Documento centrado en desktop (maxWidth editorial); en móvil la
  // ventana es más angosta y el estilo no cambia nada.
  contenido: {
    gap: spacing.lg,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  metaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  motivoBox: {
    borderColor: colors.status.danger,
    borderWidth: 1,
    backgroundColor: colors.brand.surfaceBlue,
    gap: spacing.xs,
  },
  motivoTitulo: { color: colors.status.danger },
  divisor: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
  },
  autor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  autorTextos: { flex: 1, gap: 2 },
  autorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  footer: { marginTop: spacing.xs },
});
