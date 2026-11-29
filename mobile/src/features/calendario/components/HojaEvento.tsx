import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  MapPinIcon,
  ClockIcon,
  PencilSimpleIcon,
  TrashIcon,
} from 'phosphor-react-native';

import { eliminarEvento } from '../api/eventos.api';
import { accionesEnHoja } from '../hooks/eventos-permisos';
import { esDeMiDecanato } from '../hooks/agenda-reglas';
import { useEventoDetalle } from '../hooks/useEventoDetalle';
import { useMutacionEvento } from '../hooks/useMutacionEvento';
import { useParticipacion } from '../hooks/useParticipacion';
import type { Evento } from '../types';
import { colorBarra, horaRango } from './TarjetaProximoEvento';
import { SkeletonHojaEvento } from './SkeletonHojaEvento';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { ApiError } from '@/shared/api/axios';
import {
  BotonCircular,
  HojaInferior,
  ModalConfirmacion,
  SectionHeader,
  ThemedButton,
  ThemedText,
  colors,
  radius,
  spacing,
} from '@/shared/ui';

export interface HojaEventoProps {
  /** null = cerrada (y sin fetch); con id = presentada sobre ese evento. */
  eventoId: string | null;
  /** Cierre definitivo. Conviene pasarla ya cerrado (arrastre, dim o back
   *  nativo), o por `cerrar` de los contenidos (X, éxito de mutación). */
  onCerrar: () => void;
}

/**
 * Detalle del evento — organizador real, ahora en HOJA INFERIOR (bottom
 * sheet): reemplaza al Documento de /eventos/[id], que quedó como
 * anfitrión transparente reutilizando esta misma hoja. Receta:
 * TarjetaProximoEvento expandida (header día+barra+título+meta) +
 * descripción + organizador + CTA de agenda (OFICIAL global; los de mi
 * decanato ya están en la agenda) + barra de acciones — que SOLO aparece
 * para eventos PERSONAL del dueño: los tipos
 * de staff se editan/eliminan desde la consola, la hoja los muestra
 * (accionesEnHoja). Los caminos externos — deep-links de push y la
 * consola de gestión — aterrizan en el anfitrión y presentan ESTA hoja.
 */
export function HojaEvento({ eventoId, onCerrar }: HojaEventoProps) {
  return (
    <HojaInferior abierto={eventoId !== null} onCerrar={onCerrar}>
      {({ cerrar }) =>
        eventoId === null ? null : (
          <Contenido eventoId={eventoId} cerrar={cerrar} />
        )
      }
    </HojaInferior>
  );
}

interface ContenidoProps {
  eventoId: string;
  /** Cierre animado gestionado por la hoja; onDidDismiss sube el cierre
   *  definitivo (limpia estado o hace router.back() en el anfitrión). Ese
   *  cierre llega del éxito de eliminar o del arrastre/dim/back nativo. */
  cerrar: () => void;
}

function Contenido({ eventoId, cerrar }: ContenidoProps) {
  const router = useRouter();
  const query = useEventoDetalle(eventoId);

  if (query.isPending) return <SkeletonHojaEvento />;
  if (!query.data) {
    return (
      <Estado
        mensaje={
          query.error instanceof ApiError && query.error.status === 404
            ? 'Este evento ya no está disponible.'
            : 'No se pudo cargar el evento. Revisa tu conexión.'
        }>
        <ThemedButton
          title="Reintentar"
          variant="tonal"
          size="sm"
          onPress={() => void query.refetch()}
        />
      </Estado>
    );
  }
  return <Documento evento={query.data} eventoId={eventoId} cerrar={cerrar} router={router} />;
}

function Estado({ mensaje, children }: { mensaje: string; children?: React.ReactNode }) {
  return (
    <View style={estilos.estado}>
      <ThemedText tone="secondary">{mensaje}</ThemedText>
      {children}
    </View>
  );
}

/** Cuerpo de la hoja: vertical con el ritmo de STYLE.md §3 — barra de
 *  acciones staff al tope y luego `xl` (24) entre secciones distintas,
 *  internos menores (regla de proximidad): secciones (sm), cluster (md).
 *  `cerrar` viene de la hoja (vía su render prop): éxito de eliminación
 *  se despide animado, no a secas. */
function Documento({
  evento,
  eventoId,
  cerrar,
  router,
}: {
  evento: Evento;
  eventoId: string;
  cerrar: () => void;
  router: ReturnType<typeof useRouter>;
}) {
  const inicio = new Date(evento.inicioAt);
  const usuario = useSesionStore((s) => s.usuario);
  // Regla de FICHA: la barra de acciones solo existe para PERSONAL del
  // dueño — los tipos de staff (OFICIAL/INSTITUCIONAL/FERIADO) abren la
  // hoja para VER; su edición/eliminación vive en la consola de gestión.
  const acciones = accionesEnHoja({
    esDueno: evento.usuarioId === usuario?.id,
    tipo: evento.tipo,
  });
  const hayAcciones = acciones.puedeEditar || acciones.puedeEliminar;

  const eliminar = useMutacionEvento(() => eliminarEvento(eventoId));
  const participar = useParticipacion();
  /** OFICIAL con audiencia de mi decanato: ya está en la agenda por regla
   *  (automático y fijo), así que no se ofrece agregar/quitar. */
  const autoEnAgenda = esDeMiDecanato(evento, usuario?.decanato_id ?? null);
  const [errorMutacion, setErrorMutacion] = useState<string | null>(null);
  const [errorParticipacion, setErrorParticipacion] = useState<string | null>(null);
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);

  async function ejecutarEliminacion() {
    setErrorMutacion(null);
    try {
      await eliminar.mutateAsync();
      cerrar();
    } catch (e) {
      if (e instanceof ApiError) {
        setErrorMutacion(e.message);
      } else {
        setErrorMutacion('No se pudo eliminar. Verifica tu conexión.');
      }
    }
  }

  function abrirEdicion() {
    cerrar();
    router.push(`/eventos/nuevo?id=${eventoId}` as never);
  }

  /** El círculo no trae disabled: el guard cubre el doble-tap mientras
   *  corre la mutación (el círculo muestra el spinner en su lugar). */
  function pedirBorrado() {
    if (eliminar.isPending) return;
    setConfirmarBorrado(true);
  }

  async function alternarParticipacion() {
    if (participar.agregar.isPending || participar.quitar.isPending) return;
    setErrorParticipacion(null);
    try {
      if (evento.participo) {
        await participar.quitar.mutateAsync(evento.id);
      } else {
        await participar.agregar.mutateAsync(evento.id);
      }
    } catch (e) {
      setErrorParticipacion(
        e instanceof ApiError
          ? e.message
          : 'No se pudo actualizar tu agenda. Verifica tu conexión e inténtalo de nuevo.',
      );
    }
  }

  return (
    <View style={estilos.cuerpo}>
      {/* ── Acciones staff al tope (derecha): la barra de gestión del
          evento vive ARRIBA, como.hostel propia de la hoja — no compite
          con el CTA de agenda del cluster de abajo ── */}
      {hayAcciones ? (
        <View style={estilos.acciones}>
          {acciones.puedeEditar ? (
            <BotonCircular label="Editar evento" onPress={abrirEdicion}>
              <PencilSimpleIcon size={20} color={colors.brand.primary} weight="bold" />
            </BotonCircular>
          ) : null}
          {acciones.puedeEliminar ? (
            <BotonCircular label="Eliminar evento" onPress={pedirBorrado}>
              {eliminar.isPending ? (
                <ActivityIndicator size={20} color={colors.brand.primary} />
              ) : (
                <TrashIcon size={20} color={colors.brand.primary} weight="bold" />
              )}
            </BotonCircular>
          ) : null}
        </View>
      ) : null}

      {/* ── Cabecera de identidad: el card expandido (día + barra + título
          + hora + lugar). El cierre propio no lleva botón: en la hoja el
          cierre son el arrastre hacia abajo, el dim y el botón back ── */}
      <View style={estilos.headerFila}>
        <View style={estilos.fecha}>
          <ThemedText variant="title" weight="bold">
            {inicio.getDate().toString().padStart(2, '0')}
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            {new Intl.DateTimeFormat('es-VE', { month: 'short' })
              .format(inicio)
              .replace('.', '')}
          </ThemedText>
        </View>
        <View style={[estilos.barra, { backgroundColor: colorBarra(evento) }]} />
        <View style={estilos.headerCuerpo}>
          <ThemedText variant="subtitle" weight="semibold" numberOfLines={3}>
            {evento.titulo}
          </ThemedText>
          <FilaMeta
            texto={evento.diaCompleto ? 'Todo el día' : horaRango(evento)}
            icono={<ClockIcon size={14} color={colors.text.secondary} />}
          />
          {evento.lugar ? (
            <FilaMeta
              texto={evento.lugar}
              icono={<MapPinIcon size={14} color={colors.text.secondary} />}
            />
          ) : null}
        </View>
      </View>

      {evento.descripcion ? (
        <View style={estilos.seccion}>
          <SectionHeader title="Descripción" />
          <ThemedText variant="bodySm">{evento.descripcion}</ThemedText>
        </View>
      ) : null}

      {evento.tipo === 'OFICIAL' ? (
        <View style={estilos.seccion}>
          <SectionHeader title="Organizado por" />
          <ThemedText variant="bodySm" tone="secondary">
            {evento.organizadorNombre || 'UNIMAR'}
          </ThemedText>
        </View>
      ) : null}

      {/* ── Cluster de cierre de la hoja: CTA de agenda (OFICIAL global) +
          nota de agenda automática (OFICIAL de mi decanato) + error de
          mutación — el staff (crud) ya vive en la barra del tope ── */}
      {evento.tipo === 'OFICIAL' || errorMutacion || errorParticipacion ? (
        <View style={estilos.clusterAcciones}>
          {evento.tipo === 'OFICIAL' ? (
            autoEnAgenda ? (
              <ThemedText variant="caption" tone="secondary">
                Este evento es de tu decanato y ya está en tu agenda.
              </ThemedText>
            ) : (
              <ThemedButton
                title={evento.participo ? 'Quitar de mi agenda' : 'Agregar a mi agenda'}
                // Contraste semántico del CTA: acción pendiente = primary
                // (azul sólido); acción activa/retirable = pill tonal.
                variant={evento.participo ? 'tonal' : 'primary'}
                size="md"
                loading={participar.agregar.isPending || participar.quitar.isPending}
                onPress={() => void alternarParticipacion()}
              />
            )
          ) : null}

          {errorMutacion || errorParticipacion ? (
            <ThemedText variant="caption" style={estilos.errorTexto}>
              {errorMutacion ?? errorParticipacion}
            </ThemedText>
          ) : null}
        </View>
      ) : null}

      <ModalConfirmacion
        visible={confirmarBorrado}
        titulo="Eliminar evento"
        mensaje={`¿Eliminar "${evento.titulo}"? Esta acción no se puede deshacer.`}
        textoConfirmar="Eliminar"
        destructive
        cargando={eliminar.isPending}
        onConfirmar={() => {
          setConfirmarBorrado(false);
          void ejecutarEliminacion();
        }}
        onCancelar={() => setConfirmarBorrado(false)}
      />
    </View>
  );
}

function FilaMeta({ texto, icono }: { texto: string; icono: React.ReactNode }) {
  return (
    <View style={estilos.filaMeta}>
      {icono}
      <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
        {texto}
      </ThemedText>
    </View>
  );
}

const estilos = StyleSheet.create({
  /** Raíz del Documento = jerarquía espacial según STYLE.md §3: gap xl
   *  (24) entre secciones distintas; los internos van menor (regla de
   *  proximidad) por secciones (sm) y cluster (md). */
  cuerpo: {
    gap: spacing.xl,
  },
  headerFila: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  fecha: {
    alignItems: 'center',
    alignSelf: 'center',
    gap: 0,
  },
  barra: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: radius.pill,
  },
  headerCuerpo: {
    flex: 1,
    gap: spacing.xs,
  },
  filaMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  /** Sección: título (SectionHeader) ↔ contenido a sm (8) — §3: la
   *  separación título/aula de toda ficha del sistema. */
  seccion: {
    gap: spacing.sm,
  },
  clusterAcciones: {
    gap: spacing.md,
  },
  /** Botones circulares de staff, BARRA DEL TOPE de la hoja (derecha):
   *  el CTA de agenda del cluster de abajo es entonces el único botón
   *  ancho — la barra no compite con él. */
  acciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  errorTexto: {
    color: colors.status.danger,
  },
  estado: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
});
