import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  CornersOutIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PlusIcon,
  XIcon,
} from 'phosphor-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { volverA } from '@/shared/lib/navegacion';
import {
  BotonCircular,
  Chip,
  ThemedText,
  colors,
  elevation,
  fontFamily,
  radius,
  sinAnilloNativo,
  spacing,
  touchTarget,
} from '@/shared/ui';
import { CURVA_SALIDA, MOVIMIENTO } from '@/shared/ui/movimiento';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';

import {
  ETIQUETA_TIPO,
  ETIQUETA_TIPO_SINGULAR,
  buscarLugares,
  lugarPorId,
  resolverAula,
  tiposPresentes,
} from '../catalogo';
import { LUGARES } from '../datos/campus';
import { PALETA_LUGAR } from '../paleta';
import type { Lugar, TipoLugar } from '../types';
import { MapaCampus, type MapaCampusHandle } from './MapaCampus';
import { TarjetaLugar, TarjetaSinUbicar } from './TarjetaLugar';

const MAX_RESULTADOS = 6;
const TIPOS = tiposPresentes();
const IDS_FRECUENTES = [
  'biblioteca',
  'control-estudios',
  'caja',
  'cafetin-sur',
  'banos-copiado',
] as const;

const FRECUENTES: readonly Lugar[] = IDS_FRECUENTES.map((id) => lugarPorId(id)).filter(
  (l): l is Lugar => Boolean(l),
);

/**
 * Pantalla del mapa del campus. Entradas:
 * - `aula`: código del wire académico ("Ver en el mapa" desde una clase).
 * - `lugar`: id del catálogo (enlaces internos / futuros deep-links).
 * Sin parámetros abre la vista general 3D con buscador, accesos rápidos y filtros.
 */
export function PantallaMapa({ aula, lugar: lugarInicial }: { aula?: string; lugar?: string }) {
  const insets = useSafeAreaInsets();
  const mapa = useRef<MapaCampusHandle>(null);
  const reducido = useMovimientoReducido();

  const ubicacion = useMemo(() => (aula ? resolverAula(aula) : null), [aula]);
  const inicial = ubicacion?.lugar ?? (lugarInicial ? lugarPorId(lugarInicial) : undefined);

  const [seleccionado, setSeleccionado] = useState<Lugar | null>(inicial ?? null);
  const [sinUbicar, setSinUbicar] = useState(Boolean(aula && !ubicacion));
  const [filtro, setFiltro] = useState<TipoLugar | null>(null);
  const [consulta, setConsulta] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [vista3D, setVista3D] = useState(true);

  // Los params pueden cambiar sin desmontar (otra clase → mismo /mapa).
  useEffect(() => {
    setSeleccionado(inicial ?? null);
    setSinUbicar(Boolean(aula && !ubicacion));
    if (inicial) mapa.current?.enfocar(inicial);
  }, [inicial, aula, ubicacion]);

  const tiposVisibles = useMemo(() => (filtro ? new Set([filtro]) : null), [filtro]);
  const resultados = useMemo(
    () => buscarLugares(consulta).slice(0, MAX_RESULTADOS),
    [consulta],
  );
  const lugaresFiltrados = useMemo(
    () => (filtro ? LUGARES.filter((l) => l.tipo === filtro) : []),
    [filtro],
  );

  const seleccionar = useCallback((lugar: Lugar) => {
    setSeleccionado(lugar);
    setSinUbicar(false);
    setConsulta('');
    setBuscando(false);
    Keyboard.dismiss();
    mapa.current?.enfocar(lugar);
  }, []);

  const alTocarLugar = useCallback((lugar: Lugar | null) => {
    setSeleccionado(lugar);
    setSinUbicar(false);
    Keyboard.dismiss();
    setBuscando(false);
  }, []);

  const tieneTexto = consulta.trim().length > 0;
  const mostrarResultados = buscando && tieneTexto;
  const mostrarFrecuentes = buscando && !tieneTexto;
  const mostrarTiraFiltrados =
    Boolean(filtro) && !seleccionado && !sinUbicar && lugaresFiltrados.length > 0;
  const modoPanel = mostrarResultados
    ? 'resultados'
    : mostrarFrecuentes
      ? 'frecuentes'
      : 'filtros';

  return (
    <View style={estilos.pantalla}>
      <MapaCampus
        ref={mapa}
        seleccionadoId={seleccionado?.id ?? null}
        tiposVisibles={tiposVisibles}
        onTocarLugar={alTocarLugar}
      />

      {/* Capa superior: back + buscador + filtros o sugerencias. */}
      <View style={estilos.superior} pointerEvents="box-none">
        <View style={estilos.filaBuscador}>
          <BotonCircular label="Volver" onPress={() => volverA('/')} style={estilos.botonVolver}>
            <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
          </BotonCircular>
          <View style={estilos.buscador}>
            <MagnifyingGlassIcon size={18} color={colors.text.secondary} />
            <TextInput
              value={consulta}
              onChangeText={(t) => {
                setConsulta(t);
                setBuscando(true);
              }}
              onFocus={() => setBuscando(true)}
              placeholder="Buscar aula o lugar"
              placeholderTextColor={colors.text.placeholder}
              accessibilityLabel="Buscar en el mapa"
              multiline={false}
              numberOfLines={1}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              onSubmitEditing={() => {
                const primero = resultados[0];
                if (primero) seleccionar(primero);
              }}
              style={[estilos.input, sinAnilloNativo]}
            />
            {consulta || buscando ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={consulta ? 'Borrar búsqueda' : 'Cerrar búsqueda'}
                hitSlop={8}
                onPress={() => {
                  if (consulta) {
                    setConsulta('');
                  } else {
                    setBuscando(false);
                    Keyboard.dismiss();
                  }
                }}>
                <XIcon size={16} color={colors.text.secondary} weight="bold" />
              </Pressable>
            ) : null}
          </View>
        </View>

        <Animated.View
          key={modoPanel}
          entering={
            reducido
              ? undefined
              : FadeIn.duration(MOVIMIENTO.entrada).easing(CURVA_SALIDA)
          }>
          {mostrarResultados ? (
            <View style={estilos.resultados}>
              {resultados.length === 0 ? (
                <ThemedText variant="bodySm" tone="secondary" style={estilos.sinResultados}>
                  Sin coincidencias para «{consulta.trim()}»
                </ThemedText>
              ) : (
                resultados.map((l) => (
                  <FilaLugar key={l.id} lugar={l} onPress={() => seleccionar(l)} />
                ))
              )}
            </View>
          ) : mostrarFrecuentes ? (
            <View style={estilos.resultados}>
              <ThemedText
                variant="caption"
                tone="secondary"
                style={estilos.tituloFrecuentes}>
                Destinos frecuentes
              </ThemedText>
              {FRECUENTES.map((l) => (
                <FilaLugar key={l.id} lugar={l} onPress={() => seleccionar(l)} />
              ))}
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={estilos.chips}
              keyboardShouldPersistTaps="handled">
              <Chip
                size="sm"
                etiqueta="Todo"
                activa={filtro === null}
                onPress={() => setFiltro(null)}
              />
              {TIPOS.map((tipo) => (
                <Chip
                  key={tipo}
                  size="sm"
                  etiqueta={ETIQUETA_TIPO[tipo]}
                  activa={filtro === tipo}
                  onPress={() => setFiltro(filtro === tipo ? null : tipo)}
                />
              ))}
            </ScrollView>
          )}
        </Animated.View>
      </View>

      {/* Capa inferior: controles táctiles 48×48 + tira de categoría / tarjeta. */}
      <View
        style={[estilos.inferior, { paddingBottom: insets.bottom + spacing.lg }]}
        pointerEvents="box-none">
        <View style={estilos.controles} pointerEvents="box-none">
          {Platform.OS === 'web' ? (
            <>
              <BotonCircular
                label="Acercar"
                onPress={() => mapa.current?.acercar()}
                style={estilos.botonControl}>
                <PlusIcon size={20} color={colors.brand.primary} weight="bold" />
              </BotonCircular>
              <BotonCircular
                label="Alejar"
                onPress={() => mapa.current?.alejar()}
                style={estilos.botonControl}>
                <MinusIcon size={20} color={colors.brand.primary} weight="bold" />
              </BotonCircular>
            </>
          ) : null}
          <BotonCircular
            label={vista3D ? 'Cambiar a vista plana 2D' : 'Cambiar a vista 3D'}
            onPress={() => {
              const proximo = mapa.current?.alternarVista3D();
              if (typeof proximo === 'boolean') setVista3D(proximo);
            }}
            style={estilos.botonControl}>
            <ThemedText variant="caption" weight="bold" style={estilos.textoVista}>
              {vista3D ? '2D' : '3D'}
            </ThemedText>
          </BotonCircular>
          <BotonCircular
            label="Ver todo el campus"
            onPress={() => {
              mapa.current?.recentrar();
              setVista3D(true);
            }}
            style={estilos.botonControl}>
            <CornersOutIcon size={20} color={colors.brand.primary} weight="bold" />
          </BotonCircular>
        </View>

        {seleccionado ? (
          <TarjetaLugar
            key={seleccionado.id}
            lugar={seleccionado}
            ubicacion={ubicacion}
            onCerrar={() => setSeleccionado(null)}
          />
        ) : sinUbicar && aula ? (
          <TarjetaSinUbicar aula={aula} onCerrar={() => setSinUbicar(false)} />
        ) : mostrarTiraFiltrados ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={estilos.tiraFiltrados}
            keyboardShouldPersistTaps="handled">
            {lugaresFiltrados.map((l) => (
              <Pressable
                key={l.id}
                accessibilityRole="button"
                accessibilityLabel={l.nombre}
                onPress={() => seleccionar(l)}
                style={({ pressed }) => [
                  estilos.chipFiltrado,
                  pressed && estilos.resultadoPresionado,
                ]}>
                <View
                  style={[estilos.puntoTipo, { backgroundColor: PALETA_LUGAR[l.tipo].tinta }]}
                />
                <ThemedText variant="bodySm" weight="semibold" numberOfLines={1}>
                  {l.nombre}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
}

function FilaLugar({ lugar, onPress }: { lugar: Lugar; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${lugar.nombre}, ${ETIQUETA_TIPO_SINGULAR[lugar.tipo]}`}
      onPress={onPress}
      style={({ pressed }) => [estilos.resultado, pressed && estilos.resultadoPresionado]}>
      <View style={[estilos.puntoTipo, { backgroundColor: PALETA_LUGAR[lugar.tipo].tinta }]} />
      <ThemedText variant="body" weight="medium" numberOfLines={1} style={estilos.flex}>
        {lugar.nombre}
      </ThemedText>
      <ThemedText variant="caption" tone="secondary">
        {ETIQUETA_TIPO_SINGULAR[lugar.tipo]}
      </ThemedText>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: '#ECF4E8' },
  flex: { flex: 1 },
  superior: {
    position: 'absolute',
    top: spacing.md,
    left: 0,
    right: 0,
    gap: spacing.sm,
  },
  filaBuscador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  botonVolver: {
    width: 44,
    height: 44,
  },
  buscador: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.surface,
    ...elevation.sm,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    includeFontPadding: false,
    fontFamily: fontFamily.regular,
    fontSize: 15,
    color: colors.text.primary,
  },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  resultados: {
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.bg.surface,
    ...elevation.md,
  },
  tituloFrecuentes: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  resultado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.lg,
  },
  resultadoPresionado: { backgroundColor: colors.bg.sunken },
  puntoTipo: { width: 8, height: 8, borderRadius: radius.pill },
  sinResultados: { padding: spacing.lg },
  inferior: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 0,
    gap: spacing.md,
  },
  controles: { alignSelf: 'flex-end', gap: spacing.sm },
  botonControl: {
    width: 48,
    height: 48,
  },
  textoVista: {
    color: colors.brand.primary,
    letterSpacing: 0.3,
  },
  tiraFiltrados: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chipFiltrado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.surface,
    ...elevation.md,
  },
});
