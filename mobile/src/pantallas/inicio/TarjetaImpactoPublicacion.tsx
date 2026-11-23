import { StyleSheet, View } from 'react-native';
import { ArrowRightIcon } from 'phosphor-react-native';

import { etiquetaCategoriaComunicado } from '@/features/comunicaciones/categorias';
import {
  calcularTasasEstadisticas,
  formatearPorcentajeEstadistica,
  useEstadisticas,
} from '@/features/comunicaciones/hooks/estadisticas';
import type { Comunicado } from '@/features/comunicaciones/types';
import { FORMATO_FECHA_MEDIO } from '@/shared/lib/formatos';
import {
  Card,
  PressableScale,
  Skeleton,
  SkeletonGroup,
  ThemedButton,
  ThemedText,
  colors,
  radius,
  spacing,
  touchTarget,
} from '@/shared/ui';

interface Props {
  publicacion: Comunicado;
  onAbrirPublicacion: () => void;
  onAbrirEstadisticas: () => void;
}

/**
 * Card protagonista del Inicio editorial. El documento está siempre visible;
 * el impacto solo carga agregados reales del BFF. La composición es compacta
 * a propósito: una etiqueta de estado, el título, una línea de métricas y una
 * sola acción primaria. Nada de anillos, barras o métricas duplicadas.
 */
export function TarjetaImpactoPublicacion({
  publicacion,
  onAbrirPublicacion,
  onAbrirEstadisticas,
}: Props) {
  const estadisticas = useEstadisticas(publicacion.id, true);
  const categoria = etiquetaCategoriaComunicado(publicacion.categoria);
  const tipo =
    publicacion.tipo === 'AVISO_DECANATO'
      ? 'Aviso de decanato'
      : (categoria ?? 'Comunicado');
  const fecha = FORMATO_FECHA_MEDIO.format(
    new Date(publicacion.publicadoAt ?? publicacion.updatedAt),
  );

  return (
    <Card paddingH="lg" paddingV="md" style={estilos.tarjeta}>
      <View style={estilos.cabecera}>
        <View style={estilos.pill}>
          <ThemedText variant="caption" weight="semibold" style={estilos.pillTexto}>
            Última publicación
          </ThemedText>
        </View>
        <ThemedText variant="caption" tone="secondary">
          {fecha}
        </ThemedText>
      </View>

      <View style={estilos.documento}>
        <ThemedText variant="subtitle" weight="semibold" numberOfLines={2}>
          {publicacion.titulo}
        </ThemedText>
        <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
          {tipo}
        </ThemedText>
      </View>

      {estadisticas.isPending ? (
        <SkeletonImpactoPublicacion />
      ) : estadisticas.isError ? (
        <View style={estilos.estadoImpacto}>
          <ThemedText variant="caption" weight="semibold">
            Impacto no disponible
          </ThemedText>
          <ThemedButton
            title="Reintentar"
            variant="ghost"
            size="sm"
            onPress={() => void estadisticas.refetch()}
          />
        </View>
      ) : estadisticas.data ? (
        <ContenidoImpacto datos={estadisticas.data} />
      ) : null}

      <View style={estilos.acciones}>
        <ThemedButton
          title="Ver estadísticas"
          variant="primary"
          size="sm"
          onPress={onAbrirEstadisticas}
          style={estilos.accionPrincipal}
        />
        <PressableScale
          accessibilityRole="link"
          accessibilityLabel="Ver publicación"
          hitSlop={8}
          onPress={onAbrirPublicacion}
          style={estilos.enlacePublicacion}>
          <ThemedText variant="bodySm" weight="semibold" style={estilos.enlaceTexto}>
            Ver publicación
          </ThemedText>
          <ArrowRightIcon size={14} color={colors.brand.primary} weight="bold" />
        </PressableScale>
      </View>
    </Card>
  );
}

function ContenidoImpacto({
  datos,
}: {
  datos: { lecturas: number; interesados: number; audiencia: number };
}) {
  const tasas = calcularTasasEstadisticas(datos);
  const sinAudiencia = datos.audiencia === 0;

  return (
    <View style={estilos.impacto}>
      <ThemedText variant="headline" weight="bold" style={estilos.cifra}>
        {formatearPorcentajeEstadistica(tasas.recepcion)}
      </ThemedText>
      <ThemedText variant="bodySm" tone="secondary">
        {sinAudiencia
          ? 'Sin destinatarios registrados'
          : 'de tu audiencia abrió la publicación'}
      </ThemedText>
    </View>
  );
}

export function SkeletonImpactoPublicacion() {
  return (
    <SkeletonGroup label="Cargando impacto de la publicación" style={estilos.esqueleto}>
      <Skeleton style={estilos.esqueletoCifra} />
      <Skeleton style={estilos.esqueletoDetalle} />
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    gap: spacing.md,
    overflow: 'hidden',
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pill: {
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillTexto: { color: colors.brand.primary },
  documento: { gap: 2 },
  impacto: { gap: spacing.xs },
  cifra: {
    color: colors.brand.primary,
    fontVariant: ['tabular-nums'],
  },
  estadoImpacto: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  acciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  accionPrincipal: {
    minHeight: touchTarget.min,
    flexGrow: 1,
  },
  enlacePublicacion: {
    minHeight: touchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  enlaceTexto: { color: colors.brand.primary },
  esqueleto: { gap: spacing.xs },
  esqueletoCifra: { width: 112, height: 30 },
  esqueletoDetalle: { width: '58%', height: 12 },
});
