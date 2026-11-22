import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeftIcon } from 'phosphor-react-native';

import { volverA } from '@/shared/lib/navegacion';
import { aplanarPaginas } from '@/shared/lib/paginar';
import { colors, layout, spacing } from '@/shared/ui';
import {
  EmptyState,
  HeaderTab,
  SectionHeader,
  Select,
  SkeletonGroup,
  ThemedButton,
  ThemedText,
  ThemedView,
  BotonCircular,
} from '@/shared/ui';
import { useEventosListado } from '@/features/calendario/hooks/useEventosListado';
import {
  CATEGORIAS_EVENTO,
  coincideConCategoria,
  tipoQueryPara,
  type CategoriaFiltro,
} from '@/features/calendario/categorias-evento';
import { HojaEvento } from '@/features/calendario/components/HojaEvento';
import {
  SkeletonListaProximos,
  SkeletonProximoEvento,
} from '@/features/calendario/components/SkeletonProximoEvento';
import { TarjetaProximoEvento } from '@/features/calendario/components/TarjetaProximoEvento';
import type { Evento } from '@/features/calendario/types';

/**
 * Discovery de eventos del campus: OFICIALES visibles por audiencia/RLS +
 * INSTITUCIONALES (fechas fijas), próximos, en orden cronológico. Los
 * PERSONAL quedan fuera (viven en la Agenda del dueño, decisión de
 * privacidad). El dropdown de tipo/categoría recorta server-side
 * (Institucional/Feriado) y refina en cliente los OFICIALES por audiencia
 * (Campus = global, Decanato = con decanatos), la misma taxonomía de la
 * consola de gestión. El tap en un evento abre la hoja inferior de detalle
 * (HojaEvento, con CTA de agenda y acciones staff) — el detalle no tiene
 * pantalla propia: la ruta /eventos/[id] es solo el anfitrión transparente
 * de esa hoja para los caminos externos (push, consola de gestión).
 */
export default function ListadoEventosScreen() {
  const insets = useSafeAreaInsets();
  const [categoria, setCategoria] = useState<CategoriaFiltro>('');
  const { eventos: porVentana, paginar } = useEventosListado({
    tipo: tipoQueryPara(categoria),
  });
  /** Id de la hoja inferior de detalle (null = cerrada). El id persiste
   *  durante la animación de salida para que la hoja no parpadee. */
  const [eventoIdHoja, setEventoIdHoja] = useState<string | null>(null);

  // Discovery de CAMPUS: sin PERSONAL del dueño — esos viven en la Agenda
  // (decisión de privacidad; mismo criterio que EventosSeccion/PanelSeccion).
  // El refinamiento por categoría va después del recorte server-side.
  const eventos = useMemo(
    () =>
      porVentana.data
        ? aplanarPaginas(porVentana.data.pages)
            .filter((e) => e.tipo !== 'PERSONAL')
            .filter((e) => coincideConCategoria(e, categoria))
        : [],
    [porVentana.data, categoria],
  );

  // Campus/Decanato comparten `tipo=OFICIAL` en el BFF y se separan aquí por
  // audiencia: si la página traída no tiene coincidencias, se sigue paginando
  // para no declarar vacío un filtro que sí tiene eventos más adelante.
  useEffect(() => {
    if (categoria !== 'CAMPUS' && categoria !== 'DECANATO') return;
    if (eventos.length > 0) return;
    if (!porVentana.hasNextPage || porVentana.isFetchingNextPage) return;
    paginar();
  }, [
    categoria,
    eventos.length,
    porVentana.hasNextPage,
    porVentana.isFetchingNextPage,
    paginar,
  ]);

  // Agrupar por mes para franjas de encabezado (juntos con el día clave).
  const grupos = useMemo(() => agrupar(eventos), [eventos]);

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <View style={estilos.encabezado}>
        <View style={estilos.filaEncabezado}>
          <BotonCircular label="Volver" onPress={() => volverA('/calendario')}>
            <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
          </BotonCircular>
          <HeaderTab titulo="Eventos" />
        </View>
        <View style={estilos.selectTipo}>
          <Select<CategoriaFiltro>
            valor={categoria}
            opciones={CATEGORIAS_EVENTO.map((c) => ({ valor: c.clave, etiqueta: c.etiqueta }))}
            onChange={setCategoria}
            placeholder="Tipo de evento"
            valorPlaceholder=""
            titulo="Tipo de evento"
          />
        </View>
      </View>

      {porVentana.isPending ? (
        <View style={estilos.contenido}>
          <SkeletonListaProximos filas={4} />
        </View>
      ) : porVentana.isError ? (
        <ThemedView variant="base" style={estilos.centro}>
          <ThemedText tone="secondary">No se pudo cargar la lista de eventos.</ThemedText>
          <ThemedButton
            title="Reintentar"
            variant="tonal"
            size="sm"
            onPress={() => void porVentana.refetch()}
          />
        </ThemedView>
      ) : (
        <FlatList
          data={grupos}
          keyExtractor={(g) => g.clave}
          contentContainerStyle={[
            estilos.contenido,
            {
              paddingBottom: insets.bottom + layout.bottomTabInset,
              alignSelf: 'center',
              width: '100%',
              maxWidth: layout.maxContentWidth,
            },
          ]}
          renderItem={({ item }) => (
            <View key={item.clave} style={estilos.grupo}>
              <SectionHeader title={item.etiqueta} />
              {item.eventos.map((evento) => (
                <TarjetaProximoEvento
                  key={evento.id}
                  evento={evento}
                  onPresionar={(e) => setEventoIdHoja(e.id)}
                />
              ))}
            </View>
          )}
          ListEmptyComponent={
            categoria === '' ? (
              <EmptyState
                title="Sin eventos próximos"
                message="Cuando la universidad publique eventos para tu audiencia, aparecerán aquí."
              />
            ) : (
              <EmptyState
                title="Sin eventos de ese tipo"
                message="No hay eventos de esa categoría en los próximos 90 días."
                action={
                  <ThemedButton
                    title="Ver todas"
                    variant="tonal"
                    size="sm"
                    onPress={() => setCategoria('')}
                  />
                }
              />
            )
          }
          ListFooterComponent={
            porVentana.isFetchingNextPage ? (
              <SkeletonGroup label="Cargando más eventos" style={estilos.pie}>
                <SkeletonProximoEvento compacta />
              </SkeletonGroup>
            ) : null
          }
          onEndReached={() => paginar()}
          onEndReachedThreshold={0.35}
          refreshControl={
            <RefreshControl
              refreshing={porVentana.isRefetching}
              onRefresh={() => void porVentana.refetch()}
              colors={[colors.brand.primary]}
              tintColor={colors.brand.primary}
            />
          }
        />
      )}

      {/* Hoja de detalle fuera del FlatList: portal del modal provider. */}
      <HojaEvento eventoId={eventoIdHoja} onCerrar={() => setEventoIdHoja(null)} />
    </ThemedView>
  );
}

interface GrupoMes {
  clave: string;
  etiqueta: string;
  eventos: Evento[];
}

/** Primera letra en mayúscula (los meses de es-VE bajan en minúscula). */
function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Agrupa por mes para las franjas del listado. */
function agrupar(eventos: Evento[]): GrupoMes[] {
  const mapa = new Map<string, GrupoMes>();
  for (const evento of eventos) {
    const fecha = new Date(evento.inicioAt);
    const claveMes = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
    const grupo = mapa.get(claveMes) ??
      {
        clave: claveMes,
        // Franja solo con el mes (capitalizado: el locale lo trae minúscula).
        etiqueta: capitalizar(fecha.toLocaleDateString('es-VE', { month: 'long' })),
        eventos: [],
      };
    grupo.eventos.push(evento);
    mapa.set(claveMes, grupo);
  }
  return [...mapa.values()];
}

const estilos = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  /** Aire fijo y margen horizontal del header: HeaderTab no trae padding
   *  propio (los tabs hermanos lo llevan en su scroll). */
  encabezado: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  filaEncabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  /** Dropdown de tipo: misma piel que los filtros de la consola y a todo el
   *  ancho disponible de la pantalla. */
  selectTipo: {
    marginTop: spacing.md,
    width: '100%',
    alignSelf: 'stretch',
  },
  contenido: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: 0,
  },
  /** Entre cards y entre grupos: el shadow de TarjetaProximoEvento necesita
   *  aire para respirar (el File-team sentía las filas pegadas). */
  grupo: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  footer: {
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  pie: {
    paddingVertical: spacing.lg,
  },
});
