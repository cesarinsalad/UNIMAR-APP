import { useMemo } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CalendarPlusIcon,
  CaretRightIcon,
  CheckCircleIcon,
  ClipboardTextIcon,
  EyeIcon,
  MegaphoneIcon,
  PencilSimpleIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';
import { useConteosComunicados } from '@/features/comunicaciones/hooks/useConteosComunicados';
import { useComunicadosFeed } from '@/features/comunicaciones/hooks/useComunicadosFeed';
import { useAlertasActivas } from '@/features/comunicaciones/hooks/useAlertasActivas';
import {
  puedeVerEstadisticas,
} from '@/features/comunicaciones/hooks/estadisticas';
import { visibleEnColaGestion } from '@/features/comunicaciones/helpers';
import { colorBarra, horaRango } from '@/features/calendario/components/TarjetaProximoEvento';
import { useEventosListado } from '@/features/calendario/hooks/useEventosListado';
import { useDecanatos } from '@/features/identidad/hooks/useDecanatos';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { FORMATO_FECHA_CORTO_CON_DIA, FORMATO_FECHA_MEDIO } from '@/shared/lib/formatos';
import { aplanarPaginas } from '@/shared/lib/paginar';
import { useRefrescarQueries } from '@/shared/lib/useRefrescarQueries';
import { colors, elevation, radius, spacing, useBreakpoint } from '@/shared/ui';
import {
  Card,
  EmptyState,
  PressableScale,
  Skeleton,
  SkeletonGroup,
  ThemedButton,
  ThemedText,
  ThemedView,
  TextoError,
} from '@/shared/ui';
import type { Comunicado, EstadoComunicado } from '@/features/comunicaciones/types';
import type { Evento } from '@/features/calendario/types';

export interface ResumenSeccionProps {
  /** Saltar a una cola concreta del Camino A (KPIs tapPor). */
  onIrCola: (estado: EstadoComunicado) => void;
  onIrEventos: () => void;
  /** Crear evento con el formulario propio de la consola (inline). */
  onNuevoEvento: () => void;
  /** Saltar a la sección de Alertas Urgentes (solo ADMIN). */
  onIrAlertas?: () => void;
}

/** Cantidad de previews por monitor (el mando vigila, no lee historial). */
const PREVIEWS_POR_MONITOR = 4;

function formatearPorcentaje(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return '—';
  return `${valor.toFixed(1).replace('.', ',')}%`;
}

/** Etiqueta compacta para la pill de audiencia del monitor. */
function etiquetaAudienciaCorta(
  decanatoIds: number[],
  nombres: ReadonlyMap<number, string>,
): string {
  if (decanatoIds.length === 0) return 'Toda la universidad';
  if (decanatoIds.length > 1) return `${decanatoIds.length} decanatos`;
  const id = decanatoIds[0];
  if (id === undefined) return 'Toda la universidad';
  const nombre = nombres.get(id);
  return nombre && nombre.length <= 24 ? nombre : `Decanato ${id}`;
}

/**
 * Vista 1 del módulo de gestión (doc §Vista 1): acciones rápidas arriba,
 * tres KPIs y dos monitores espejo con Top 4 + acceso "Ver todos →". El
 * alcance lo decide RLS en el BFF: el COMUNICADOR solo ve lo de su decanato,
 * el ADMIN lo global.
 */
export function ResumenSeccion({
  onIrCola,
  onIrEventos,
  onNuevoEvento,
  onIrAlertas,
}: ResumenSeccionProps) {
  const breakpoint = useBreakpoint();
  const esEscritorio = breakpoint === 'escritorio';
  const esMovil = breakpoint === 'movil';
  const insets = useSafeAreaInsets();
  const permisos = usePermisos();
  const feed = useComunicadosFeed(null, null, true);
  const { eventos: eventosVentana } = useEventosListado();
  const { conteos, error: errorConteos } = useConteosComunicados();
  const alertasActivas = useAlertasActivas(permisos.esAdmin);
  const totalAlertasActivas = alertasActivas.data?.length ?? 0;
  const decanatos = useDecanatos();
  const usuario = useSesionStore((s) => s.usuario);
  const { refrescando, refrescar } = useRefrescarQueries();

  const nombresDecanatos = useMemo(
    () => new Map((decanatos.data ?? []).map((d) => [d.id, d.nombre])),
    [decanatos.data],
  );

  function cifra(estado: EstadoComunicado): string {
    if (conteos) return `${conteos[estado] ?? 0}`;
    return errorConteos ? '—' : '…';
  }

  const comunicados = useMemo(
    () =>
      feed.data
        ? aplanarPaginas(feed.data.pages)
            .filter((c) => visibleEnColaGestion(c, usuario?.id, usuario?.rol))
            .slice(0, PREVIEWS_POR_MONITOR)
        : [],
    [feed.data, usuario?.id, usuario?.rol],
  );

  const eventos = useMemo(() => {
    if (!eventosVentana.data) return [];
    const ahora = Date.now();
    return aplanarPaginas(eventosVentana.data.pages)
      .filter((e) => e.tipo !== 'PERSONAL')
      .filter((e) => new Date(e.inicioAt).getTime() >= ahora);
  }, [eventosVentana.data]);

  const cargandoComunicados = feed.isPending;
  const cargandoEventos = eventosVentana.isPending;
  // Un refetch fallido con datos previos no debe borrar la información
  // disponible; el error de carga completa sí reemplaza el estado vacío.
  const errorComunicados = feed.isError && !feed.data;
  const errorEventos = eventosVentana.isError && !eventosVentana.data;
  const sinConteos = Boolean(errorConteos) && !conteos;
  const tasaLectura = conteos?.tasaLecturaPromedio30d;
  const cifraTasa = sinConteos ? '—' : !conteos ? '…' : formatearPorcentaje(tasaLectura);

  function detalleKpi(valor: number | undefined, cero: string, positivo: string): string {
    if (sinConteos) return 'No disponible';
    return valor === 0 ? cero : positivo;
  }

  const kpiPendientes = (
    <KpiCard
      etiqueta="Por revisar"
      cifra={cifra('PENDIENTE')}
      detalle={detalleKpi(conteos?.PENDIENTE, 'Nada pendiente', 'Pendientes de aprobación')}
      icono={
        conteos?.PENDIENTE === 0 ? (
          <CheckCircleIcon size={16} color={colors.status.success} weight="bold" />
        ) : (
          <ClipboardTextIcon size={16} color={colors.brand.primary} weight="bold" />
        )
      }
      onPress={() => onIrCola('PENDIENTE')}
    />
  );

  const kpiBorradores = (
    <KpiCard
      etiqueta="Borradores"
      cifra={cifra('BORRADOR')}
      detalle={detalleKpi(conteos?.BORRADOR, 'Nada en redacción', 'En redacción')}
      icono={<PencilSimpleIcon size={16} color={colors.brand.primary} weight="bold" />}
      onPress={() => onIrCola('BORRADOR')}
    />
  );

  const kpiTasa = (
    <KpiCard
      etiqueta="Tasa de lectura"
      cifra={cifraTasa}
      detalle="Tasa promedio de lectura en los últimos 30 días"
      icono={<EyeIcon size={16} color={colors.brand.primary} weight="bold" />}
    />
  );

  return (
    <ThemedView variant="base" style={estilos.pane}>
      <ScrollView
        contentContainerStyle={[estilos.scroll, { paddingBottom: insets.bottom + spacing.xxl }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => void refrescar([['comunicados'], ['eventos'], ['alertas']])}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>

        {/* ── Aviso rápido de alertas activas (solo ADMIN) ── */}
        {permisos.esAdmin && onIrAlertas && totalAlertasActivas > 0 ? (
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={`Gestionar ${totalAlertasActivas} ${
              totalAlertasActivas === 1 ? 'alerta urgente activa' : 'alertas urgentes activas'
            }`}
            onPress={onIrAlertas}
            style={estilos.franjaAlerta}>
            <View style={estilos.franjaAlertaIzq}>
              <WarningCircleIcon size={18} color={colors.alerta.ink} weight="fill" />
              <ThemedText
                variant="bodySm"
                weight="semibold"
                numberOfLines={2}
                style={estilos.franjaAlertaTexto}>
                {totalAlertasActivas === 1
                  ? '1 alerta urgente activa'
                  : `${totalAlertasActivas} alertas urgentes activas`}
              </ThemedText>
            </View>
            <View style={estilos.franjaAccion}>
              <ThemedText
                variant="bodySm"
                weight="semibold"
                style={estilos.franjaAlertaTexto}>
                Gestionar
              </ThemedText>
              <CaretRightIcon size={16} color={colors.alerta.ink} weight="bold" />
            </View>
          </PressableScale>
        ) : null}

        {/* ── Acciones de la vista, sin título redundante con la navegación ── */}
        <View style={estilos.cabeceraResumen}>
          <View style={[estilos.accionesRapidas, esMovil && estilos.accionesRapidasMovil]}>
            <ThemedButton
              title="Nuevo comunicado"
              variant="primary"
              size="sm"
              icon={<MegaphoneIcon size={16} color={colors.text.onPrimary} weight="bold" />}
              onPress={() => router.push('/comunicados/nuevo' as never)}
              style={[estilos.accionComunicado, esMovil && estilos.accionAnchoCompleto]}
            />
            <ThemedButton
              title="Nuevo evento"
              variant="tonal"
              size="sm"
              icon={<CalendarPlusIcon size={16} color={colors.brand.primary} weight="bold" />}
              onPress={onNuevoEvento}
              style={[estilos.accionEvento, esMovil && estilos.accionAnchoCompleto]}
            />
            {permisos.esAdmin && onIrAlertas ? (
              <ThemedButton
                title="Emitir alerta urgente"
                variant="secondary"
                size="sm"
                icon={<WarningCircleIcon size={16} color={colors.alerta.ink} weight="bold" />}
                onPress={onIrAlertas}
                style={[estilos.accionAlerta, esMovil && estilos.accionAnchoCompleto]}
              />
            ) : null}
          </View>
        </View>

        {/* ── KPIs: 3 columnas desktop; 2 + tasa a ancho completo en móvil. ── */}
        <View style={[estilos.kpis, esEscritorio && estilos.kpisDesktop]}>
          {esEscritorio ? (
            <>
              {kpiPendientes}
              {kpiBorradores}
              {kpiTasa}
            </>
          ) : (
            <>
              <View style={estilos.kpiFila}>
                {kpiPendientes}
                {kpiBorradores}
              </View>
              <View style={estilos.kpiFila}>{kpiTasa}</View>
            </>
          )}
        </View>

        {/* ── Monitores espejo: mismo esqueleto, dominios distintos.
            Desktop: lado a lado; móvil: apilados. ── */}
        <View style={[estilos.monitores, esEscritorio && estilos.monitoresDesktop]}>
          <MonitorContainer
            eyebrow="Últimos comunicados"
            monitorEstilo={esEscritorio ? estilos.monitorEscritorio : undefined}
            pie={
              <PieGestionar
                label="Ver todos los comunicados"
                onPress={() => onIrCola('PUBLICADO')}
              />
            }>
            {cargandoComunicados ? (
              <ListadoSkeleton label="Cargando comunicados" />
            ) : errorComunicados ? (
              <ErrorMonitor
                mensaje="No se pudieron cargar los comunicados."
                onReintentar={() => void feed.refetch()}
              />
            ) : comunicados.length > 0 ? (
              comunicados.map((c, indice) => (
                <PreviewComunicado
                  key={c.id}
                  comunicado={c}
                  // Sin pill en la fila: la audiencia solo se anuncia al lector de pantalla.
                  audiencia={etiquetaAudienciaCorta(c.decanatoIds, nombresDecanatos)}
                  conSeparador={indice > 0}
                />
              ))
            ) : (
              <EmptyState
                title="Sin comunicados publicados"
                message="Publica el primero para tu audiencia."
                style={estilos.vacioMonitor}
              />
            )}
          </MonitorContainer>

          <MonitorContainer
            eyebrow="Próximos eventos"
            monitorEstilo={esEscritorio ? estilos.monitorEscritorio : undefined}
            pie={<PieGestionar label="Ver todos los eventos" onPress={onIrEventos} />}>
            {cargandoEventos ? (
              <ListadoSkeleton label="Cargando eventos" />
            ) : errorEventos ? (
              <ErrorMonitor
                mensaje="No se pudieron cargar los eventos."
                onReintentar={() => void eventosVentana.refetch()}
              />
            ) : eventos.length > 0 ? (
              eventos
                .slice(0, PREVIEWS_POR_MONITOR)
                .map((evento, indice) => (
                  <PreviewEvento key={evento.id} evento={evento} conSeparador={indice > 0} />
                ))
            ) : (
              <EmptyState
                title="Sin eventos próximos"
                message="Crea el próximo evento del decanato."
                style={estilos.vacioMonitor}
              />
            )}
          </MonitorContainer>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

/* ── Tarjetas KPI ─────────────────────────────────────────────────────────── */

function KpiCard({
  etiqueta,
  cifra,
  detalle,
  icono,
  onPress,
}: {
  etiqueta: string;
  cifra: string;
  detalle?: string;
  icono?: React.ReactNode;
  /** Sin destino exacto, el KPI es informativo (no se anuncia como botón). */
  onPress?: () => void;
}) {
  const etiquetaAccesible = `${etiqueta}: ${cifra}${detalle ? `, ${detalle}` : ''}`;
  const contenido = (
    <Card paddingV="md" style={estilos.kpi}>
      <View style={estilos.kpiCabecera}>
        <ThemedText
          variant="body"
          weight="semibold"
          numberOfLines={2}
          style={estilos.kpiEtiqueta}>
          {etiqueta}
        </ThemedText>
        {icono}
      </View>
      <View style={estilos.kpiCifraFila}>
        <ThemedText variant="headline" weight="bold" style={estilos.kpiCifra}>
          {cifra}
        </ThemedText>
      </View>
      {detalle ? (
        <View style={estilos.kpiDetalleFila}>
          <ThemedText
            variant="caption"
            tone="secondary"
            numberOfLines={2}
            style={estilos.kpiDetalle}>
            {detalle}
          </ThemedText>
          {onPress ? (
            <CaretRightIcon size={14} color={colors.brand.primary} weight="bold" />
          ) : null}
        </View>
      ) : null}
    </Card>
  );

  return (
    // La celda reparte el ancho de su fila con `flex: 1`; sin porcentajes
    // anidados ni flexWrap, que colapsaban las tarjetas en escritorio.
    <View style={estilos.kpiCelda}>
      {onPress ? (
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel={etiquetaAccesible}
          containerStyle={estilos.kpiEnvoltorio}
          style={estilos.kpiEnvoltorio}
          onPress={onPress}>
          {contenido}
        </PressableScale>
      ) : (
        <View accessible accessibilityLabel={etiquetaAccesible} style={estilos.kpiEnvoltorio}>
          {contenido}
        </View>
      )}
    </View>
  );
}

/* ── Monitor espejo (tarjeta + título + contenido + pie) ────────────────── */

function MonitorContainer({
  eyebrow,
  monitorEstilo,
  pie,
  children,
}: {
  eyebrow: string;
  monitorEstilo?: { flex?: number };
  pie: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card style={[estilos.monitor, monitorEstilo]}>
      <ThemedText variant="body" weight="semibold" style={estilos.eyebrow}>
        {eyebrow}
      </ThemedText>
      <View style={estilos.monitorCuerpo}>{children}</View>
      {pie}
    </Card>
  );
}

function ErrorMonitor({
  mensaje,
  onReintentar,
}: {
  mensaje: string;
  onReintentar: () => void;
}) {
  return (
    <View style={estilos.errorMonitor}>
      <TextoError>{mensaje}</TextoError>
      <ThemedButton
        title="Reintentar"
        variant="tonal"
        size="sm"
        onPress={onReintentar}
      />
    </View>
  );
}

/** Pie del monitor: el "Ver todos →" del doc (target ≥44). */
function PieGestionar({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={estilos.pieFila}>
      <ThemedText variant="bodySm" weight="semibold" style={estilos.pieTexto}>
        {label}
      </ThemedText>
      <CaretRightIcon size={14} color={colors.brand.primary} weight="bold" />
    </PressableScale>
  );
}

/* ── Previews con stat integrada (lecturas del wire, sin llamadas por-ítem) ── */

function PreviewComunicado({
  comunicado,
  audiencia,
  conSeparador = false,
}: {
  comunicado: Comunicado;
  audiencia: string;
  conSeparador?: boolean;
}) {
  const usuario = useSesionStore((s) => s.usuario);
  const permiso = puedeVerEstadisticas(
    usuario?.rol ?? null,
    comunicado.autorId === usuario?.id,
    comunicado.decanatoIds,
    usuario?.decanato_id ?? null,
    comunicado.tipo,
  );

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Comunicado: ${comunicado.titulo}. Audiencia: ${audiencia}`}
      onPress={() => router.push(`/comunicados/${comunicado.id}` as never)}
      style={[estilos.fila, conSeparador && estilos.filaSeparada]}>
      <View style={[estilos.barra, { backgroundColor: colors.brand.primary }]} />
      <View style={estilos.filaCuerpo}>
        <ThemedText variant="bodySm" weight="semibold" numberOfLines={2}>
          {comunicado.titulo}
        </ThemedText>
        <View style={estilos.filaMeta}>
          <ThemedText variant="caption" tone="secondary" numberOfLines={1} style={estilos.meta}>
            {FORMATO_FECHA_MEDIO.format(new Date(comunicado.publicadoAt ?? comunicado.updatedAt))}
          </ThemedText>
          {permiso && comunicado.lecturasCount !== undefined ? (
            <View style={estilos.stat}>
              <EyeIcon size={12} color={colors.brand.primary} weight="bold" />
              <ThemedText variant="caption" weight="semibold" style={estilos.statCifra}>
                {comunicado.lecturasCount}
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>
    </PressableScale>
  );
}

function PreviewEvento({
  evento,
  conSeparador = false,
}: {
  evento: Evento;
  conSeparador?: boolean;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`Evento: ${evento.titulo}`}
      onPress={() => router.push(`/eventos/${evento.id}` as never)}
      style={[estilos.fila, conSeparador && estilos.filaSeparada]}>
      <View style={[estilos.barra, { backgroundColor: colorBarra(evento) }]} />
      <View style={estilos.filaCuerpo}>
        <ThemedText variant="bodySm" weight="semibold" numberOfLines={2}>
          {evento.titulo}
        </ThemedText>
        <View style={estilos.filaMeta}>
          <ThemedText variant="caption" tone="secondary" numberOfLines={1} style={estilos.meta}>
            {`${FORMATO_FECHA_CORTO_CON_DIA.format(new Date(evento.inicioAt))} · ${
              evento.diaCompleto ? 'Todo el día' : horaRango(evento)
            }`}
          </ThemedText>
        </View>
      </View>
    </PressableScale>
  );
}

/** Esqueleto estructural del listado de un monitor. */
function ListadoSkeleton({ label }: { label: string }) {
  return (
    <SkeletonGroup label={label} style={estilos.esqueleto}>
      {[0, 1, 2, 3].map((fila) => (
        <View
          key={fila}
          style={[estilos.esqueletoFila, fila > 0 && estilos.esqueletoFilaSeparada]}>
          <Skeleton redondo style={estilos.esqueletoBarra} />
          <View style={estilos.esqueletoCuerpo}>
            <Skeleton style={estilos.esqueletoTitulo} />
            <Skeleton style={estilos.esqueletoMeta} />
          </View>
        </View>
      ))}
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  pane: { flex: 1, backgroundColor: colors.bg.canvas },
  scroll: { padding: spacing.lg, gap: spacing.lg },

  /* ── Cabecera de la vista ── */
  cabeceraResumen: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.md,
  },
  accionesRapidas: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  accionesRapidasMovil: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  accionAnchoCompleto: { width: '100%' },
  accionComunicado: {
    borderWidth: 0,
    ...elevation.md,
  },
  accionEvento: {
    backgroundColor: colors.bg.surface,
    ...elevation.sm,
  },
  accionAlerta: {
    backgroundColor: colors.alerta.tint,
    borderColor: colors.alerta.border,
    ...elevation.sm,
  },
  franjaAlerta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.alerta.tint,
    borderWidth: 1,
    borderColor: colors.alerta.border,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  franjaAlertaIzq: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  franjaAlertaTexto: {
    color: colors.alerta.ink,
    flexShrink: 1,
  },
  franjaAccion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },

  /* ── KPIs ── */
  kpis: { gap: spacing.md },
  kpisDesktop: { flexDirection: 'row' },
  kpiFila: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  kpiCelda: {
    flex: 1,
    minWidth: 0,
  },
  kpiEnvoltorio: {
    flexGrow: 1,
  },
  kpi: {
    flexGrow: 1,
    gap: spacing.xs,
  },
  kpiCabecera: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  kpiEtiqueta: {
    flex: 1,
  },
  kpiCifraFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  kpiCifra: {
    color: colors.brand.primary,
    fontVariant: ['tabular-nums'],
  },
  kpiDetalleFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  kpiDetalle: { flex: 1 },

  /* ── Monitores ── */
  monitores: { gap: spacing.lg },
  monitoresDesktop: { flexDirection: 'row' },
  monitorEscritorio: { flex: 1, minWidth: 0 },
  monitor: { gap: spacing.md },
  monitorCuerpo: { flex: 1, gap: spacing.md },
  eyebrow: {
    letterSpacing: 0.2,
    color: colors.text.primary,
  },

  /* ── Filas de preview ── */
  fila: {
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 44,
  },
  filaSeparada: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.md,
  },
  barra: { width: 3, borderRadius: 2 },
  filaCuerpo: { flex: 1, gap: 2 },
  filaMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  meta: { flexShrink: 1 },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },
  statCifra: { color: colors.brand.primary, fontVariant: ['tabular-nums'] },

  pieFila: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  pieTexto: { color: colors.brand.primary },
  vacioMonitor: {
    minHeight: 120,
    paddingVertical: spacing.md,
    justifyContent: 'center',
  },
  errorMonitor: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  esqueleto: { gap: spacing.md },
  esqueletoFila: {
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 44,
  },
  esqueletoFilaSeparada: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.md,
  },
  esqueletoBarra: { width: 3, height: 32 },
  esqueletoCuerpo: { flex: 1, gap: spacing.sm },
  esqueletoTitulo: { width: '72%', height: 18 },
  esqueletoMeta: { width: '45%', height: 14 },
});
