import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  CornersOutIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PlusIcon,
  XIcon,
} from 'phosphor-react-native';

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

import {
  ETIQUETA_TIPO,
  ETIQUETA_TIPO_SINGULAR,
  buscarLugares,
  lugarPorId,
  resolverAula,
  tiposPresentes,
} from '../catalogo';
import { COLORES_PLANO, PALETA_LUGAR } from '../paleta';
import type { Lugar, TipoLugar } from '../types';
import { MapaCampus, type MapaCampusHandle } from './MapaCampus';
import { TarjetaLugar, TarjetaSinUbicar } from './TarjetaLugar';

const MAX_RESULTADOS = 6;
const TIPOS = tiposPresentes();

/**
 * Pantalla del mapa del campus. Entradas:
 * - `aula`: código del wire académico ("Ver en el mapa" desde una clase).
 * - `lugar`: id del catálogo (enlaces internos / futuros deep-links).
 * Sin parámetros abre la vista general con buscador y filtros por tipo.
 */
export function PantallaMapa({ aula, lugar: lugarInicial }: { aula?: string; lugar?: string }) {
  const insets = useSafeAreaInsets();
  const mapa = useRef<MapaCampusHandle>(null);

  const ubicacion = useMemo(() => (aula ? resolverAula(aula) : null), [aula]);
  const inicial = ubicacion?.lugar ?? (lugarInicial ? lugarPorId(lugarInicial) : undefined);

  const [seleccionado, setSeleccionado] = useState<Lugar | null>(inicial ?? null);
  const [sinUbicar, setSinUbicar] = useState(Boolean(aula && !ubicacion));
  const [filtro, setFiltro] = useState<TipoLugar | null>(null);
  const [consulta, setConsulta] = useState('');
  const [buscando, setBuscando] = useState(false);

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

  const mostrarResultados = buscando && consulta.trim().length > 0;

  return (
    <View style={estilos.pantalla}>
      <MapaCampus
        ref={mapa}
        seleccionadoId={seleccionado?.id ?? null}
        tiposVisibles={tiposVisibles}
        onTocarLugar={alTocarLugar}
      />

      {/* Capa superior: back + buscador + filtros. */}
      <View style={estilos.superior} pointerEvents="box-none">
        <View style={estilos.filaBuscador}>
          <BotonCircular label="Volver" onPress={() => volverA('/')}>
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
            {consulta ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Borrar búsqueda"
                hitSlop={8}
                onPress={() => setConsulta('')}>
                <XIcon size={16} color={colors.text.secondary} weight="bold" />
              </Pressable>
            ) : null}
          </View>
        </View>

        {mostrarResultados ? (
          <View style={estilos.resultados}>
            {resultados.length === 0 ? (
              <ThemedText variant="bodySm" tone="secondary" style={estilos.sinResultados}>
                Sin coincidencias para «{consulta.trim()}»
              </ThemedText>
            ) : (
              resultados.map((l) => (
                <Pressable
                  key={l.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${l.nombre}, ${ETIQUETA_TIPO_SINGULAR[l.tipo]}`}
                  onPress={() => seleccionar(l)}
                  style={({ pressed }) => [estilos.resultado, pressed && estilos.resultadoPresionado]}>
                  <View
                    style={[estilos.puntoTipo, { backgroundColor: PALETA_LUGAR[l.tipo].tinta }]}
                  />
                  <ThemedText variant="body" weight="medium" numberOfLines={1} style={estilos.flex}>
                    {l.nombre}
                  </ThemedText>
                  <ThemedText variant="caption" tone="secondary">
                    {ETIQUETA_TIPO_SINGULAR[l.tipo]}
                  </ThemedText>
                </Pressable>
              ))
            )}
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={estilos.chips}
            keyboardShouldPersistTaps="handled">
            <Chip size="sm" etiqueta="Todo" activa={filtro === null} onPress={() => setFiltro(null)} />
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
      </View>

      {/* Capa inferior: controles de zoom + tarjeta del lugar. */}
      <View
        style={[estilos.inferior, { paddingBottom: insets.bottom + spacing.lg }]}
        pointerEvents="box-none">
        <View style={estilos.controles} pointerEvents="box-none">
          <BotonCircular label="Acercar" onPress={() => mapa.current?.acercar()}>
            <PlusIcon size={20} color={colors.brand.primary} weight="bold" />
          </BotonCircular>
          <BotonCircular label="Alejar" onPress={() => mapa.current?.alejar()}>
            <MinusIcon size={20} color={colors.brand.primary} weight="bold" />
          </BotonCircular>
          <BotonCircular label="Ver todo el campus" onPress={() => mapa.current?.recentrar()}>
            <CornersOutIcon size={20} color={colors.brand.primary} weight="bold" />
          </BotonCircular>
        </View>
        {seleccionado ? (
          <TarjetaLugar
            lugar={seleccionado}
            ubicacion={ubicacion}
            onCerrar={() => setSeleccionado(null)}
          />
        ) : sinUbicar && aula ? (
          <TarjetaSinUbicar aula={aula} onCerrar={() => setSinUbicar(false)} />
        ) : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: COLORES_PLANO.fondo },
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
});
