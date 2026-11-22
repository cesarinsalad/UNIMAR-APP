import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeftIcon,
  ArrowsLeftRightIcon,
  CalendarBlankIcon,
  ClipboardTextIcon,
  SignOutIcon,
  SquaresFourIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

import { SelectorPerfilSheet } from '@/features/identidad/components/SelectorPerfilSheet';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { esRolWeb } from '@/features/identidad/types';
import { colors, radius, spacing, touchTarget } from '@/shared/ui';
import { BotonCircular, ThemedText, ThemedView, useBreakpoint } from '@/shared/ui';
import { useDecanatos } from '@/features/identidad/hooks/useDecanatos';
import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import { useAlertasActivas } from '@/features/comunicaciones/hooks/useAlertasActivas';
import type { EstadoComunicado } from '@/features/comunicaciones/types';
import { ResumenSeccion } from '@/pantallas/gestion/ResumenSeccion';
import { ComunicadosSeccion, type EstadoCola } from '@/pantallas/gestion/ComunicadosSeccion';
import { EventosSeccion, type ModoEventos } from '@/pantallas/gestion/EventosSeccion';
import { AlertasSeccion } from '@/pantallas/gestion/AlertasSeccion';

type Seccion = 'resumen' | 'comunicados' | 'eventos' | 'alertas';

/** Nav de la consola; hrefs/fila únicos, sin navegadores anidados. */
const NAV: { clave: Seccion; etiqueta: string; icono: typeof SquaresFourIcon }[] = [
  { clave: 'resumen', etiqueta: 'Resumen', icono: SquaresFourIcon },
  { clave: 'comunicados', etiqueta: 'Comunicados', icono: ClipboardTextIcon },
  { clave: 'eventos', etiqueta: 'Eventos', icono: CalendarBlankIcon },
];

const ESTADOS_VALIDOS: string[] = [
  'BORRADOR',
  'PENDIENTE',
  'PUBLICADO',
  'ARCHIVADO',
];

/** Deep-links tolerantes: ?seccion=colas (alias histórico) sigue resolviendo. */
function seccionDeParam(accion: string | undefined, esAdmin: boolean): Seccion {
  if (accion === 'colas') return 'comunicados';
  if (accion === 'comunicados') return 'comunicados';
  if (accion === 'eventos') return 'eventos';
  if (accion === 'alertas' && esAdmin) return 'alertas';
  return 'resumen';
}

/**
 * Consola de staff — UNA pantalla con 3 secciones (doc §2): Resumen /
 * Comunicados (Camino A) / Eventos (Camino B). Navegación adaptativa
 * (doc §3): sidebar en escritorio, segmented control tactile bajo el
 * encabezado contextual en móvil/tablet. Sin navegadores anidados: el
 * shell renderiza la sección activa como View con flex propio. Guard de
 * rol al frente: el estudiante que teclea la URL rebota a los tabs. Los
 * editores de comunicados siguen como pantallas full-screen del Stack
 * (/comunicados/nuevo) abiertas sobre la consola.
 */
export default function ConsolaGestionScreen() {
  const permisos = usePermisos();
  const usuario = useSesionStore((s) => s.usuario);
  const perfiles = useSesionStore((s) => s.perfiles);
  const breakpoint = useBreakpoint();
  const esEscritorio = breakpoint === 'escritorio';
  // En web no existe "la app": el link "Volver a la app" sería muerto
  // (la compuerta del root rebota `/` de vuelta a la consola).
  const esWeb = Platform.OS === 'web';
  const perfilesWeb = useMemo(
    () => perfiles.filter((p) => esRolWeb(p.rol)),
    [perfiles],
  );
  const puedeAlternarWeb = esWeb && perfilesWeb.length > 1;
  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const { seccion: seccionParam, estado: estadoParam } = useLocalSearchParams<{
    seccion?: string;
    estado?: string;
  }>();

  // Deep-link tolerante: ?seccion=colas&estado=PENDIENTE pre-selecciona.
  const [seccion, setSeccion] = useState<Seccion>(
    seccionParam ? seccionDeParam(String(seccionParam), permisos.esAdmin) : 'resumen',
  );
  // Sin ?estado= válido se aterriza en "Todos" (''): la consola del staff
  // no debe abrir sesgada a Borradores. Los KPIs del Resumen siguen
  // eligiendo su estado explícitamente con irCola.
  const [estadoCola, setEstadoCola] = useState<EstadoCola>(
    (ESTADOS_VALIDOS as string[]).includes(estadoParam ?? '')
      ? (estadoParam as EstadoComunicado)
      : '',
  );
  // Modo de la sección de eventos: lista, creación o edición inline (el
  // formulario propio de la consola vive dentro del shell, sin navegar).
  const [modoEventos, setModoEventos] = useState<ModoEventos>({ vista: 'lista' });

  const navVisible = useMemo(
    () =>
      permisos.esAdmin
        ? [
            ...NAV,
            {
              clave: 'alertas' as const,
              etiqueta: 'Alertas',
              icono: WarningCircleIcon,
            },
          ]
        : NAV,
    [permisos.esAdmin],
  );
  const alertasActivas = useAlertasActivas(permisos.esAdmin);
  const hayAlertasActivas = (alertasActivas.data?.length ?? 0) > 0;

  if (!permisos.puedeCrearComunicado) {
    return <Redirect href="/" />;
  }

  function irCola(estado: EstadoComunicado) {
    setEstadoCola(estado);
    setSeccion('comunicados');
  }

  /**
   * Nav de secciones: entrar a Comunicados desde otra sección aterriza en
   * "Todos" — el chip activo no se arrastra de la visita anterior. Dentro
   * de Comunicados, tocar la tab no borra el filtro que el usuario eligió;
   * los KPIs del Resumen fijan su estado por irCola.
   */
  function irSeccion(destino: Seccion) {
    if (destino === 'comunicados' && seccion !== 'comunicados') setEstadoCola('');
    setSeccion(destino);
  }

  function irEventos() {
    setModoEventos({ vista: 'lista' });
    setSeccion('eventos');
  }

  function irAlertas() {
    if (permisos.esAdmin) setSeccion('alertas');
  }

  function volverALaApp() {
    router.navigate('/');
  }

  function nuevoEvento() {
    setModoEventos({ vista: 'crear' });
    setSeccion('eventos');
  }

  const seccionActiva =
    seccion === 'resumen' ? (
      <ResumenSeccion
        onIrCola={irCola}
        onIrEventos={irEventos}
        onNuevoEvento={nuevoEvento}
        onIrAlertas={permisos.esAdmin ? irAlertas : undefined}
      />
    ) : seccion === 'comunicados' ? (
      <ComunicadosSeccion estado={estadoCola} onEstado={setEstadoCola} />
    ) : seccion === 'alertas' && permisos.esAdmin ? (
      <AlertasSeccion />
    ) : (
      <EventosSeccion modo={modoEventos} onModo={setModoEventos} />
    );

  if (esEscritorio) {
    return (
      <View style={estilos.fila}>
        <ThemedView variant="base" style={estilos.sidebar}>
          {/* Masthead del rail: título en voz de la casa + rol pill. */}
          <View style={estilos.sidebarCabecera}>
            <ThemedText variant="title" weight="semibold">
              Gestión
            </ThemedText>
            <ThemedView variant="elevated" style={estilos.pillRol}>
              <ThemedText variant="caption" weight="semibold" style={estilos.pillRolTexto}>
                {etiquetaRol(usuario?.rol)}
              </ThemedText>
            </ThemedView>
          </View>
          <EncabezadoAlcance />
          <View style={estilos.nav}>
            {navVisible.map(({ clave, etiqueta, icono: Icono }) => {
              const activo = seccion === clave;
              return (
                <Pressable
                  key={clave}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activo }}
                  onPress={() => irSeccion(clave)}>
                  <ThemedView variant={activo ? 'elevated' : 'base'} style={estilos.itemNav}>
                    <Icono
                      size={20}
                      color={activo ? colors.brand.primary : colors.text.secondary}
                      weight={activo ? 'duotone' : 'regular'}
                    />
                    <ThemedText
                      variant="bodySm"
                      weight={activo ? 'semibold' : 'medium'}
                      style={[
                        estilos.itemNavTexto,
                        activo ? { color: colors.brand.primary } : undefined,
                      ]}>
                      {etiqueta}
                    </ThemedText>
                    {clave === 'alertas' && hayAlertasActivas ? (
                      <View style={estilos.puntoAlerta} />
                    ) : null}
                  </ThemedView>
                </Pressable>
              );
            })}
          </View>

          {/* Cerrar sesión / cambiar perfil en web */}
          <View style={estilos.accionesSidebar}>
            {puedeAlternarWeb ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cambiar perfil"
                onPress={() => setSelectorAbierto(true)}>
                <View style={estilos.volverFila}>
                  <ArrowsLeftRightIcon size={16} color={colors.brand.primary} />
                  <ThemedText variant="bodySm" weight="medium" style={estilos.cambiarTexto}>
                    Cambiar perfil
                  </ThemedText>
                </View>
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              onPress={() => {
                void useSesionStore.getState().logout();
              }}>
              <View style={estilos.volverFila}>
                <SignOutIcon size={16} color={colors.status.danger} />
                <ThemedText variant="bodySm" weight="medium" style={estilos.salirTexto}>
                  Cerrar sesión
                </ThemedText>
              </View>
            </Pressable>
          </View>

          {!esWeb ? (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Volver a la app"
              onPress={() => router.navigate('/')}
              style={estilos.volverSidebar}>
              <View style={estilos.volverFila}>
                <ArrowLeftIcon size={16} color={colors.text.secondary} />
                <ThemedText variant="bodySm" tone="secondary" weight="medium">
                  Volver a la app
                </ThemedText>
              </View>
            </Pressable>
          ) : null}
        </ThemedView>

        <View style={estilos.contenido}>{seccionActiva}</View>
        {puedeAlternarWeb ? (
          <SelectorPerfilSheet
            abierto={selectorAbierto}
            onCerrar={() => setSelectorAbierto(false)}
            soloWeb
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={estilos.col}>
      {/* Tope móvil: una sola superficie blanca (espejo del sidebar de
          escritorio) para header + navegación, separada del canvas. El back
          circular da salida en el teléfono; en escritorio lo da el sidebar y
          en web no existe "la app" a la que volver (la compuerta rebota `/`
          a la consola), así que el botón no se pinta. */}
      <View style={estilos.cabeceraCap}>
        <View style={estilos.cabeceraMovil}>
          {!esWeb ? (
            <BotonCircular label="Volver a la app" onPress={volverALaApp}>
              <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
            </BotonCircular>
          ) : null}
          <View style={estilos.cabeceraTexto}>
            <ThemedText variant="title" weight="semibold" numberOfLines={2}>
              Gestión
            </ThemedText>
          </View>
          {puedeAlternarWeb ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cambiar perfil"
              onPress={() => setSelectorAbierto(true)}
              style={estilos.botonCambiarMovil}>
              <ArrowsLeftRightIcon size={15} color={colors.brand.primary} weight="bold" />
              <ThemedText variant="caption" weight="semibold" style={estilos.cambiarTexto}>
                Cambiar perfil
              </ThemedText>
            </Pressable>
          ) : null}
        </View>

        <SegmentoNavegacion
          nav={navVisible}
          hayAlertasActivas={hayAlertasActivas}
          seccion={seccion}
          onSelect={irSeccion}
        />
      </View>
      <View style={estilos.contenido}>{seccionActiva}</View>
      {puedeAlternarWeb ? (
        <SelectorPerfilSheet
          abierto={selectorAbierto}
          onCerrar={() => setSelectorAbierto(false)}
          soloWeb
        />
      ) : null}
    </View>
  );
}

/** Nombre del decanato activo (catálogo), para el encabezado decanal. */
function EncabezadoAlcance() {
  const usuario = useSesionStore((s) => s.usuario);
  const permisos = usePermisos();
  const decanatos = useDecanatos();

  const alcance = permisos.esAdmin
    ? 'Toda la plataforma'
    : decanatos.data?.find((d) => d.id === usuario?.decanato_id)?.nombre ??
      `Decanato ${usuario?.decanato_id ?? '—'}`;
  return (
    <ThemedText variant="caption" tone="secondary" numberOfLines={2} style={estilos.alcanceSidebar}>
      {alcance}
    </ThemedText>
  );
}

/** Segmented control táctil (doc §3 móvil): píldora de 3 segmentos. Solo
 *  texto: a 360dp el icono + etiqueta truncaba («Comunica…») — el estado
 *  activo ya vive en el tinte azul + semibold, el icono era ruido. */
function SegmentoNavegacion({
  nav,
  hayAlertasActivas,
  seccion,
  onSelect,
}: {
  nav: typeof NAV;
  hayAlertasActivas: boolean;
  seccion: Seccion;
  onSelect: (seccion: Seccion) => void;
}) {
  const conScroll = nav.length > 3;
  const opciones = nav.map(({ clave, etiqueta }) => {
    const activo = seccion === clave;
    return (
      <Pressable
        key={clave}
        accessibilityRole="tab"
        accessibilityState={{ selected: activo }}
        onPress={() => onSelect(clave)}
        style={conScroll ? estilos.segmentoOpcionScroll : estilos.segmentoOpcion}>
        <ThemedView
          variant={activo ? 'elevated' : 'base'}
          style={[
            estilos.segmentoPieza,
            conScroll && estilos.segmentoPiezaCompacta,
          ]}>
          <View style={estilos.segmentoTextoFila}>
            <ThemedText
              variant="caption"
              weight={activo ? 'semibold' : 'medium'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={activo ? { color: colors.brand.primary } : undefined}>
              {etiqueta}
            </ThemedText>
            {clave === 'alertas' && hayAlertasActivas ? (
              <View style={estilos.puntoAlerta} />
            ) : null}
          </View>
        </ThemedView>
      </Pressable>
    );
  });

  return (
    <View style={estilos.segmentoWrap}>
      {conScroll ? (
        <View style={estilos.segmento}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={estilos.segmentoScroll}>
            {opciones}
          </ScrollView>
        </View>
      ) : (
        <View style={estilos.segmento}>{opciones}</View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  col: { flex: 1 },
  sidebar: {
    width: 252,
    borderRightWidth: 1,
    borderRightColor: colors.border.subtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  sidebarCabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  alcanceSidebar: { marginTop: spacing.xs },
  pillRol: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    flexShrink: 0,
  },
  pillRolTexto: { color: colors.brand.primary },
  nav: { gap: spacing.xs, marginTop: spacing.xl },
  itemNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  itemNavTexto: { flex: 1 },
  puntoAlerta: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.status.danger,
  },
  accionesSidebar: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  volverSidebar: { marginTop: spacing.sm },
  salirTexto: { color: colors.status.danger },
  cambiarTexto: { color: colors.brand.primary },
  botonCambiarMovil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.brand.surfaceBlue,
  },
  volverFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  contenido: { flex: 1 },

  /* ── Móvil/tablet: tope blanco + header + segmented ── */
  cabeceraCap: {
    backgroundColor: colors.bg.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  cabeceraMovil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  cabeceraTexto: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  segmentoWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  segmento: {
    flexDirection: 'row',
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radius.pill,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segmentoOpcion: { flex: 1 },
  segmentoScroll: {
    flexGrow: 1,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segmentoOpcionScroll: {
    flexGrow: 1,
    minWidth: 82,
  },
  segmentoPieza: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  segmentoPiezaCompacta: {
    paddingHorizontal: spacing.sm,
  },
  segmentoTextoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
