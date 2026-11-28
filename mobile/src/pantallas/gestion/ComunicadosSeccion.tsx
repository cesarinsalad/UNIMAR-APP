import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArchiveIcon,
  ArrowCounterClockwiseIcon,
  BooksIcon,
  ChartBarIcon,
  CheckCircleIcon,
  EyeIcon,
  GraduationCapIcon,
  MagnifyingGlassIcon,
  MegaphoneIcon,
  PaperPlaneTiltIcon,
  PencilSimpleIcon,
  TrashIcon,
  XCircleIcon,
  XIcon,
} from 'phosphor-react-native';

import {
  aprobarComunicado,
  archivarComunicado,
  desarchivarComunicado,
  eliminarComunicado,
  publicarComunicado,
  rechazarComunicado,
  solicitarRevisionComunicado,
} from '@/features/comunicaciones/api/comunicados.api';
import { ModalEstadisticasComunicado } from '@/features/comunicaciones/components/ModalEstadisticasComunicado';
import { ModalRechazo } from '@/features/comunicaciones/components/ModalRechazo';
import { iconoDeCarrera } from '@/features/comunicaciones/components/SelectorCarreras';
import { puedeVerEstadisticas } from '@/features/comunicaciones/hooks/estadisticas';
import {
  esDevuelto,
  etiquetaSegmentacionComunicado,
  etiquetaTrimestre,
  visibleEnColaGestion,
} from '@/features/comunicaciones/helpers';
import {
  CATEGORIAS_COMUNICADO,
  type CategoriaComunicado,
} from '@/features/comunicaciones/categorias';
import { useMisComunicados } from '@/features/comunicaciones/hooks/useMisComunicados';
import { useTransicionComunicado } from '@/features/comunicaciones/hooks/useMutacionComunicado';
import { accionesPermitidas } from '@/features/comunicaciones/hooks/accionesPermitidas';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { useCarreras } from '@/features/identidad/hooks/useCarreras';
import { useDecanatos } from '@/features/identidad/hooks/useDecanatos';
import { usePensums } from '@/features/identidad/hooks/usePensums';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { ApiError } from '@/shared/api/axios';
import { aplanarPaginas } from '@/shared/lib/paginar';
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue';
import { FORMATO_FECHA_MEDIO } from '@/shared/lib/formatos';
import { colors, fontFamily, radius, spacing } from '@/shared/ui';
import {
  BadgeEstado,
  CeldaConMenu,
  ContextoMenuAbierto,
  EstadoCentrado,
  HojaMenuAcciones,
  MenuAcciones,
  ModalConfirmacion,
  SkeletonCard,
  SkeletonGroup,
  SkeletonLista,
  SkeletonTabla,
  Select,
  TextoError,
  ThemedButton,
  ThemedText,
  ThemedView,
  sinAnilloNativo,
  type AccionGestionItem,
  type ColumnaTabla,
  useEsDesktop,
} from '@/shared/ui';
import {
  TRIMESTRES_SEGMENTACION,
  type Comunicado,
  type EstadoComunicado,
  type TrimestreSegmentacion,
} from '@/features/comunicaciones/types';

/**
 * Chips de estado del Camino A (doc §Vista 2). `DEVUELTO` es el estado
 * derivado (BORRADOR + motivoRechazo — el BFF no tiene estado RECHAZADO):
 * la query pide BORRADOR y la cola filtra en cliente. '' = Todos.
 */
export type EstadoCola = EstadoComunicado | '' | 'DEVUELTO';

const CHIPS: { clave: EstadoCola; etiqueta: string }[] = [
  { clave: '', etiqueta: 'Todos' },
  { clave: 'BORRADOR', etiqueta: 'Borradores' },
  { clave: 'PENDIENTE', etiqueta: 'En revisión' },
  { clave: 'PUBLICADO', etiqueta: 'Publicados' },
  { clave: 'DEVUELTO', etiqueta: 'Devueltos' },
  { clave: 'ARCHIVADO', etiqueta: 'Archivados' },
];

const CATEGORIAS_COLA: { valor: CategoriaComunicado | ''; etiqueta: string }[] = [
  { valor: '', etiqueta: 'Todas' },
  ...CATEGORIAS_COMUNICADO,
];

const TRIMESTRES_COLA: { valor: TrimestreSegmentacion | ''; etiqueta: string }[] = [
  { valor: '', etiqueta: 'Todos' },
  ...TRIMESTRES_SEGMENTACION.map((valor) => ({
    valor,
    etiqueta: etiquetaTrimestre(valor),
  })),
];

const COLUMNAS: ColumnaTabla[] = [
  { titulo: 'Publicación', flex: 2.2 },
  { titulo: 'Estado', width: 118 },
  { titulo: 'Autor', flex: 1 },
  { titulo: 'Notifica a', flex: 1 },
  { titulo: 'Fecha', width: 100 },
  { titulo: 'Lecturas', width: 104, align: 'right' },
  { titulo: '', width: 48, align: 'right' },
];

export interface ComunicadosSeccionProps {
  /** El estado lo dueña la consola (deep-link ?estado=). */
  estado: EstadoCola;
  onEstado: (estado: EstadoCola) => void;
}

/**
 * Camino A — listado y gestión de comunicados (doc §Vista 2). Filtros
 * server-side (búsqueda q, estado, decanato del ADMIN, categoría) + tablas
 * de escritorio / tarjetas táctiles ( `< 768`), con las acciones por
 * rol×estado del doc: EDITAR, ENVIAR, APROBAR, RECHAZAR (con motivo),
 * PUBLICAR, ARCHIVAR, DESARCHIVAR y ELIMINAR (borrado lógico, autor o
 * ADMIN en cualquier estado). Transiciones OPTIMISTAS con la misma
 * mutación del detalle: la fila sale al instante y si el BFF rechaza,
 * vuelve exacta. La RLS decide el alcance.
 */
export function ComunicadosSeccion({ estado, onEstado }: ComunicadosSeccionProps) {
  const insets = useSafeAreaInsets();
  const esDesktop = useEsDesktop();
  const permisos = usePermisos();
  const usuario = useSesionStore((s) => s.usuario);
  const decanatos = useDecanatos();
  const carreras = useCarreras();
  const pensums = usePensums();
  const nombresDecanatos = useMemo(
    () => new Map((decanatos.data ?? []).map((d) => [d.id, d.nombre])),
    [decanatos.data],
  );
  const nombresCarreras = useMemo(
    () => new Map((carreras.data ?? []).map((c) => [c.id, c.nombre])),
    [carreras.data],
  );
  const nombresPensums = useMemo(
    () => new Map((pensums.data ?? []).map((p) => [p.id, p.nombre])),
    [pensums.data],
  );

  const [textoBusqueda, setTextoBusqueda] = useState('');
  const busqueda = useDebouncedValue(textoBusqueda.trim());
  const [categoria, setCategoria] = useState<CategoriaComunicado | ''>('');
  const [decanatoFiltro, setDecanatoFiltro] = useState<number | null>(null);
  const [carreraFiltro, setCarreraFiltro] = useState<number | null>(null);
  const [pensumFiltro, setPensumFiltro] = useState<number | null>(null);
  const [trimestreFiltro, setTrimestreFiltro] = useState<TrimestreSegmentacion | ''>('');

  const decanatoParaCarreras = permisos.esAdmin
    ? decanatoFiltro
    : (usuario?.decanato_id ?? null);
  const carrerasFiltroDisponibles = useMemo(
    () =>
      decanatoParaCarreras !== null
        ? (carreras.data ?? []).filter((c) => c.decanatoId === decanatoParaCarreras)
        : [],
    [carreras.data, decanatoParaCarreras],
  );
  const pensumsFiltroDisponibles = useMemo(() => {
    const carrerasDisponibles = new Set(carrerasFiltroDisponibles.map((c) => c.id));
    return (pensums.data ?? []).filter(
      (p) =>
        carrerasDisponibles.has(p.carreraId) &&
        (carreraFiltro === null || p.carreraId === carreraFiltro),
    );
  }, [pensums.data, carrerasFiltroDisponibles, carreraFiltro]);

  // 'DEVUELTO' baja a BORRADOR en la query y se afina en cliente.
  const estadoQuery: EstadoComunicado | null =
    estado === 'DEVUELTO' ? 'BORRADOR' : estado === '' ? null : estado;
  const soloDevueltos = estado === 'DEVUELTO';

  const query = useMisComunicados(estadoQuery, {
    q: busqueda || undefined,
    categoria: categoria || undefined,
    decanatoId: permisos.esAdmin && decanatoFiltro !== null ? decanatoFiltro : undefined,
    carreraId: carreraFiltro !== null ? carreraFiltro : undefined,
    pensumId: pensumFiltro !== null ? pensumFiltro : undefined,
    trimestre: trimestreFiltro || undefined,
  });
  const comunicados = aplanarPaginas(query.data?.pages).filter(
    (c) =>
      visibleEnColaGestion(c, usuario?.id, usuario?.rol) &&
      (soloDevueltos ? esDevuelto(c) : true),
  );
  const chipsEstado = permisos.esAdmin
    ? CHIPS.filter((chip) => chip.clave !== 'DEVUELTO')
    : CHIPS;

  // UNA transición compuesta para las 7 acciones (el detalle usa el mismo
  // patrón): optimistic removal por id + invalidate del prefijo al éxito.
  // ELIMINAR devuelve void (204) y descarta la caché del detalle.
  const transicion = useTransicionComunicado<
    { accion: AccionCola; id: string; motivo?: string },
    Comunicado | void
  >(ejecutarTransicion);
  const [filaEnVuelo, setFilaEnVuelo] = useState<string | null>(null);
  const [erroresFila, setErroresFila] = useState<{ [id: string]: string }>({});
  const [porRechazar, setPorRechazar] = useState<Comunicado | null>(null);
  const [errorRechazo, setErrorRechazo] = useState<string | null>(null);
  const [porBorrar, setPorBorrar] = useState<Comunicado | null>(null);
  const [porAcciones, setPorAcciones] = useState<Comunicado | null>(null);
  const [porEstadisticas, setPorEstadisticas] = useState<Comunicado | null>(null);
  /** Fila con el `⋮` abierto (desktop): la celda se eleva por contexto
   *  para que el dropdown pinte encima de sus hermanas en web. */
  const [menuAbiertoId, setMenuAbiertoId] = useState<string | null>(null);

  const ocupado = transicion.isPending;

  useEffect(() => {
    if (porRechazar === null) setErrorRechazo(null);
  }, [porRechazar]);

  function limpiarErrorFila(id: string) {
    setErroresFila((prev) => {
      if (!(id in prev)) return prev;
      const { [id]: _descartado, ...resto } = prev;
      return resto;
    });
  }

  async function ejecutar(accion: AccionCola, c: Comunicado, motivo?: string) {
    limpiarErrorFila(c.id);
    setFilaEnVuelo(c.id);
    try {
      await transicion.mutateAsync({ accion, id: c.id, motivo });
    } catch (e) {
      setErroresFila((prev) => ({
        ...prev,
        [c.id]: e instanceof ApiError ? e.message : 'No se pudo completar. Verifica tu conexión.',
      }));
    } finally {
      setFilaEnVuelo(null);
    }
  }

  /**
   * Rechazo SIN perder el motivo: el modal no se cierra hasta conocer el
   * desenlace (éxito → cierra; fallo → queda abierto con el texto intacto).
   */
  async function confirmarRechazo(motivo: string) {
    const objetivo = porRechazar;
    if (!objetivo) return;
    limpiarErrorFila(objetivo.id);
    setFilaEnVuelo(objetivo.id);
    try {
      await transicion.mutateAsync({ accion: 'RECHAZAR', id: objetivo.id, motivo });
      setPorRechazar(null);
    } catch (e) {
      setErrorRechazo(
        e instanceof ApiError ? e.message : 'No se pudo rechazar. Verifica tu conexión.',
      );
    } finally {
      setFilaEnVuelo(null);
    }
  }

  function accionesPara(c: Comunicado): AccionGestionItem[] {
    const p = accionesPermitidas({
      rol: usuario?.rol ?? null,
      esAutor: c.autorId === usuario?.id,
      estado: c.estado,
      tipo: c.tipo,
    });
    const lista: AccionGestionItem[] = [
      { clave: 'VER', etiqueta: 'Ver detalle', icono: EyeIcon },
    ];
    // Las estadísticas solo tienen sentido cuando la publicación ya salió
    // (o conserva histórico archivado). La RLS/el BFF tiene la última palabra.
    if (
      (c.estado === 'PUBLICADO' || c.estado === 'ARCHIVADO') &&
      puedeVerEstadisticas(
        usuario?.rol ?? null,
        c.autorId === usuario?.id,
        c.decanatoIds,
        usuario?.decanato_id ?? null,
        c.tipo,
      )
    ) {
      lista.push({ clave: 'ESTADISTICAS', etiqueta: 'Estadísticas', icono: ChartBarIcon });
    }
    if (p.puedeEditar) lista.push({ clave: 'EDITAR', etiqueta: 'Editar', icono: PencilSimpleIcon });
    if (p.puedeSolicitarRevision) {
      lista.push({ clave: 'ENVIAR', etiqueta: 'Enviar a revisión', icono: PaperPlaneTiltIcon });
    }
    if (p.puedeAprobar) lista.push({ clave: 'APROBAR', etiqueta: 'Aprobar borrador', icono: CheckCircleIcon });
    if (p.puedeRechazar) lista.push({ clave: 'RECHAZAR', etiqueta: 'Rechazar con motivo', icono: XCircleIcon, destructiva: true });
    if (p.puedePublicar) {
      lista.push({
        clave: 'PUBLICAR',
        etiqueta: c.tipo === 'AVISO_DECANATO' ? 'Publicar aviso' : 'Publicar borrador',
        icono: MegaphoneIcon,
      });
    }
    if (p.puedeArchivar) lista.push({ clave: 'ARCHIVAR', etiqueta: 'Archivar', icono: ArchiveIcon });
    if (p.puedeDesarchivar) {
      lista.push({ clave: 'DESARCHIVAR', etiqueta: 'Desarchivar', icono: ArrowCounterClockwiseIcon });
    }
    if (p.puedeEliminar) {
      lista.push({ clave: 'ELIMINAR', etiqueta: 'Eliminar', icono: TrashIcon, destructiva: true });
    }
    return lista;
  }

  function elegirAccion(clave: string, c: Comunicado) {
    setPorAcciones(null);
    switch (clave) {
      case 'VER':
        router.navigate(`/comunicados/${c.id}` as never);
        break;
      case 'ESTADISTICAS':
        setPorEstadisticas(c);
        break;
      case 'EDITAR':
        router.push(`/comunicados/nuevo?id=${c.id}` as never);
        break;
      case 'RECHAZAR':
        setPorRechazar(c);
        break;
      case 'ELIMINAR':
        setPorBorrar(c);
        break;
      default:
        void ejecutar(clave as AccionCola, c);
    }
  }

  function renderItem({ item }: ListRenderItemInfo<Comunicado>) {
    const audiencia = etiquetaSegmentacionComunicado({
      decanatoIds: item.decanatoIds,
      carreraIds: item.carreraIds,
      pensumIds: item.pensumIds,
      trimestres: item.trimestres,
      nombresDecanatos,
      nombresCarreras,
      nombresPensums,
    });
    if (esDesktop) {
      return (
        <FilaCola
          comunicado={item}
          audiencia={audiencia}
          acciones={accionesPara(item)}
          ocupado={ocupado}
          enVuelo={filaEnVuelo === item.id}
          error={erroresFila[item.id]}
          menuAbierto={menuAbiertoId === item.id}
          onMenuAbierto={(abierto) => setMenuAbiertoId(abierto ? item.id : null)}
          onAbrir={() => router.navigate(`/comunicados/${item.id}` as never)}
          onElegir={(clave) => elegirAccion(clave, item)}
        />
      );
    }
    return (
      <TarjetaCola
        comunicado={item}
        audiencia={audiencia}
        onAbrir={() => router.navigate(`/comunicados/${item.id}` as never)}
        onMenu={() => setPorAcciones(item)}
      />
    );
  }

  return (
    <ThemedView variant="base" style={estilos.container}>
      {/* Búsqueda server-side (título O cuerpo). */}
      <View style={estilos.filtros}>
        <View style={estilos.campoBusqueda}>
          <MagnifyingGlassIcon size={18} color={colors.text.secondary} />
          <TextInput
            value={textoBusqueda}
            onChangeText={setTextoBusqueda}
            placeholder="Buscar por título o contenido..."
            placeholderTextColor={colors.text.placeholder}
            autoCorrect={false}
            autoComplete="off"
            autoCapitalize="none"
            style={estilos.inputBusqueda}
            accessibilityLabel="Buscar comunicados"
          />
          {textoBusqueda.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
              hitSlop={spacing.sm}
              style={estilos.botonLimpiar}
              onPress={() => setTextoBusqueda('')}>
              <XIcon size={16} color={colors.text.secondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Filtros dropdown: estado, categoría, decanato (solo ADMIN — al
          comunicador su RLS ya le acota el alcance), carrera y trimestre. */}
      <View style={estilos.filaFiltrosAbajo}>
        <View style={esDesktop ? estilos.selectEstado : estilos.selectMovil}>
          <Select<EstadoCola>
            valor={estado}
            opciones={chipsEstado.map((chip) => ({ valor: chip.clave, etiqueta: chip.etiqueta }))}
            onChange={onEstado}
            placeholder="Estado"
            valorPlaceholder=""
            titulo="Estado de la publicación"
          />
        </View>
        <View style={esDesktop ? estilos.selectCategoria : estilos.selectMovil}>
          <Select<CategoriaComunicado | ''>
            valor={categoria}
            opciones={CATEGORIAS_COLA.map((c) => ({ valor: c.valor, etiqueta: c.etiqueta }))}
            onChange={setCategoria}
            placeholder="Categoría"
            valorPlaceholder=""
            titulo="Categoría"
          />
        </View>
        {permisos.esAdmin ? (
          <View
            style={
              esDesktop
                ? estilos.selectDecanato
                : carrerasFiltroDisponibles.length > 0
                  ? estilos.selectMovilCompleto
                  : estilos.selectMovil
            }>
            <Select<number | null>
              valor={decanatoFiltro}
              opciones={[
                { valor: null, etiqueta: 'Todos' },
                ...(decanatos.data ?? []).map((d) => ({ valor: d.id, etiqueta: d.nombre })),
              ]}
              onChange={(valor) => {
                setDecanatoFiltro(valor);
                setCarreraFiltro(null);
                setPensumFiltro(null);
              }}
              placeholder="Decanato"
              valorPlaceholder={null}
              titulo="Decanato"
            />
          </View>
        ) : null}
        {carrerasFiltroDisponibles.length > 0 ? (
          <View style={esDesktop ? estilos.selectCarrera : estilos.selectMovil}>
            <Select<number | null>
              valor={carreraFiltro}
              opciones={[
                { valor: null, etiqueta: 'Todas', icono: BooksIcon },
                ...carrerasFiltroDisponibles.map((c) => ({
                  valor: c.id,
                  etiqueta: c.nombre,
                  icono: iconoDeCarrera(c.nombre),
                })),
              ]}
              onChange={(valor) => {
                setCarreraFiltro(valor);
                setPensumFiltro(null);
              }}
              placeholder="Carrera"
              valorPlaceholder={null}
              titulo="Carrera"
            />
          </View>
        ) : null}
        {pensumsFiltroDisponibles.length > 0 ? (
          <View style={esDesktop ? estilos.selectPensum : estilos.selectMovil}>
            <Select<number | null>
              valor={pensumFiltro}
              opciones={[
                { valor: null, etiqueta: 'Todos', icono: GraduationCapIcon },
                ...pensumsFiltroDisponibles.map((p) => ({
                  valor: p.id,
                  etiqueta: p.nombre,
                  icono: GraduationCapIcon,
                })),
              ]}
              onChange={setPensumFiltro}
              placeholder="Pensum"
              valorPlaceholder={null}
              titulo="Pensum"
            />
          </View>
        ) : null}
        <View style={esDesktop ? estilos.selectTrimestre : estilos.selectMovil}>
          <Select<TrimestreSegmentacion | ''>
            valor={trimestreFiltro}
            opciones={TRIMESTRES_COLA}
            onChange={setTrimestreFiltro}
            placeholder="Trimestre"
            valorPlaceholder=""
            titulo="Trimestre"
          />
        </View>
      </View>

      {query.isPending ? (
        <EsqueletoCola esDesktop={esDesktop} />
      ) : query.isError ? (
        <EstadoCentrado gap>
          <TextoError>No se pudo cargar la cola.</TextoError>
          <ThemedButton title="Reintentar" variant="tonal" size="sm" onPress={() => void query.refetch()} />
        </EstadoCentrado>
      ) : (
        <ContextoMenuAbierto.Provider value={menuAbiertoId}>
          <FlatList
            // Desktop También FlatList (la paginación y el esqueleto SON la
            // misma receta): la "tabla" la compone el ListHeader.
            data={comunicados}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            CellRendererComponent={CeldaConMenu}
            contentContainerStyle={[
              esDesktop ? estilos.contenidoTabla : estilos.contenido,
              { paddingBottom: insets.bottom + spacing.xxl },
            ]}
            ListHeaderComponent={esDesktop ? (comunicados.length > 0 ? <CabeceraTabla /> : null) : null}
            ListEmptyComponent={
              textoBusqueda ||
              categoria ||
              carreraFiltro !== null ||
              pensumFiltro !== null ||
              trimestreFiltro !== '' ||
              (decanatoFiltro !== null && permisos.esAdmin) ? (
                <EstadoCentrado>
                  <ThemedText variant="bodyLg" weight="semibold">
                    Sin resultados
                  </ThemedText>
                  <ThemedText tone="secondary">
                    Ajusta la búsqueda o los filtros.
                  </ThemedText>
                </EstadoCentrado>
              ) : soloDevueltos ? (
                <EstadoCentrado>
                  <ThemedText variant="bodyLg" weight="semibold">
                    Nada devuelto
                  </ThemedText>
                  <ThemedText tone="secondary">
                    No hay comunicados con observaciones pendientes.
                  </ThemedText>
                </EstadoCentrado>
              ) : (
                <EstadoCentrado>
                  <ThemedText variant="bodyLg" weight="semibold">
                    Nada aquí
                  </ThemedText>
                  <ThemedText tone="secondary">
                    No hay comunicados en este estado.
                  </ThemedText>
                  <ThemedButton
                    title="Crear comunicado"
                    size="sm"
                    onPress={() => router.push('/comunicados/nuevo' as never)}
                  />
                </EstadoCentrado>
              )
            }
            ListFooterComponent={
              query.isFetchingNextPage ? (
                <SkeletonGroup
                  label="Cargando más comunicados"
                  style={estilos.pie}>
                  <SkeletonCard largo={2} />
                </SkeletonGroup>
              ) : null
            }
            onEndReached={() => {
              if (query.hasNextPage && !query.isFetchingNextPage) {
                void query.fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.35}
            refreshControl={
              <RefreshControl
                refreshing={query.isRefetching}
                onRefresh={() => void query.refetch()}
                colors={[colors.brand.primary]}
                tintColor={colors.brand.primary}
              />
            }
          />
        </ContextoMenuAbierto.Provider>
      )}

      {/* Hoja de acciones ÚNICA (móvil): una instancia, filas eligen. */}
      {!esDesktop ? (
        <HojaMenuAcciones
          abierto={porAcciones !== null}
          onCerrar={() => setPorAcciones(null)}
          acciones={porAcciones ? accionesPara(porAcciones) : []}
          onElegir={(clave) => {
            const c = porAcciones;
            setPorAcciones(null);
            if (c) elegirAccion(clave, c);
          }}
        />
      ) : null}

      <ModalRechazo
        visible={porRechazar !== null}
        cargando={filaEnVuelo === porRechazar?.id}
        error={errorRechazo ?? undefined}
        onCancelar={() => setPorRechazar(null)}
        onConfirmar={(motivo) => {
          void confirmarRechazo(motivo);
        }}
      />

      <ModalEstadisticasComunicado
        comunicado={porEstadisticas}
        onCerrar={() => setPorEstadisticas(null)}
      />

      <ModalConfirmacion
        visible={porBorrar !== null}
        titulo="Eliminar comunicado"
        mensaje={
          porBorrar
            ? `¿Eliminar "${porBorrar.titulo}"? Dejará de aparecer en la app. Esta acción no se puede deshacer.`
            : ''
        }
        textoConfirmar="Eliminar"
        destructive
        onConfirmar={() => {
          const objetivo = porBorrar;
          setPorBorrar(null);
          if (objetivo) void ejecutar('ELIMINAR', objetivo);
        }}
        onCancelar={() => setPorBorrar(null)}
      />
    </ThemedView>
  );
}

/** Acciones transicionales del Camino A (la VER no presenta: va al detalle). */
type AccionCola =
  | 'VER'
  | 'EDITAR'
  | 'ENVIAR'
  | 'APROBAR'
  | 'RECHAZAR'
  | 'PUBLICAR'
  | 'ARCHIVAR'
  | 'DESARCHIVAR'
  | 'ELIMINAR';

async function ejecutarTransicion(
  id: string,
  motivo: string,
  args: { accion: AccionCola; id: string; motivo?: string },
) {
  switch (args.accion) {
    case 'ENVIAR':
      return solicitarRevisionComunicado(id);
    case 'APROBAR':
      return aprobarComunicado(id);
    case 'RECHAZAR':
      return rechazarComunicado(id, motivo);
    case 'PUBLICAR':
      return publicarComunicado(id);
    case 'ARCHIVAR':
      return archivarComunicado(id);
    case 'DESARCHIVAR':
      return desarchivarComunicado(id);
    case 'ELIMINAR':
      return eliminarComunicado(id);
    default:
      throw new Error(`Acción no transicional: ${args.accion}`);
  }
}

/* ── Tabla de escritorio ───────────────────────────────────────────────────── */

/**
 * Cabecera de la tabla: replica el layout de `FilaCola` — los datos viven
 * en un bloque `flex: 1` y la celda de 48 del `⋮` es hermana suya. Si se
 * pintaran las 7 columnas planas, los flex se repartirían también el
 * hueco del menú (48 + gap) y todo lo posterior a las flexibles quedaría
 * corrido a la izquierda: "Lecturas" dejaba de caer sobre el ojo.
 */
function CabeceraTabla() {
  const columnasDatos = COLUMNAS.slice(0, -1);
  const columnaMenu = COLUMNAS[COLUMNAS.length - 1];
  return (
    <View style={estilos.cabeceraTabla}>
      <View style={estilos.cabeceraDatos}>
        {columnasDatos.map((c, indice) => (
          <View
            key={c.titulo || `col-${indice}`}
            style={{
              width: c.width,
              flex: c.width === undefined ? c.flex : undefined,
              // Eje horizontal (la columna es flex en columna): `align`
              // mueve los hijos, NO `justifyContent` (que en columna es
              // vertical y dejaba "Lecturas" pegada a la izquierda).
              alignItems: c.align === 'right' ? 'flex-end' : 'flex-start',
            }}>
            <ThemedText variant="caption" tone="tertiary">
              {c.titulo}
            </ThemedText>
          </View>
        ))}
      </View>
      <View style={{ width: columnaMenu?.width ?? 48 }} />
    </View>
  );
}

/** Fila tabla desktop: columnas + menú `⋮` limpio a la derecha. */
function FilaCola({
  comunicado,
  audiencia,
  acciones,
  ocupado,
  enVuelo,
  error,
  menuAbierto,
  onMenuAbierto,
  onAbrir,
  onElegir,
}: {
  comunicado: Comunicado;
  audiencia: string;
  acciones: AccionGestionItem[];
  ocupado: boolean;
  enVuelo: boolean;
  error?: string;
  /** El estado del `⋮` lo dueña la sección (eleva la celda abierta). */
  menuAbierto: boolean;
  onMenuAbierto: (abierto: boolean) => void;
  onAbrir: () => void;
  onElegir: (clave: string) => void;
}) {
  return (
    <View>
      <ThemedView variant="card" style={[estilos.filaTabla, enVuelo && estilos.filaEnVuelo]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Abrir comunicado: ${comunicado.titulo}`}
          onPress={onAbrir}
          style={estilos.filaContenido}>
          {/* Publicación: título + motivo devuelto; el estado va en su
              columna propia (más escaneable que bajo el título). */}
          <View style={{ flex: COLUMNAS[0]?.flex ?? 2, gap: 2 }}>
            <ThemedText variant="bodySm" weight="semibold" numberOfLines={2}>
              {comunicado.titulo}
            </ThemedText>
            {esDevuelto(comunicado) ? (
              <ThemedText variant="caption" numberOfLines={1} style={estilos.motivo}>
                Devuelto: {comunicado.motivoRechazo}
              </ThemedText>
            ) : null}
          </View>
          <View style={{ width: COLUMNAS[1]?.width ?? 118 }}>
            <BadgeEstado estado={estadoVisual(comunicado)} />
          </View>
          <ThemedText variant="caption" tone="secondary" style={{ flex: 1 }} numberOfLines={1}>
            {comunicado.autorNombre}
          </ThemedText>
          <ThemedText variant="caption" tone="secondary" style={{ flex: 1 }} numberOfLines={1}>
            {audiencia}
          </ThemedText>
          <ThemedText variant="caption" tone="tertiary" style={{ width: 100 }} numberOfLines={1}>
            {FORMATO_FECHA_MEDIO.format(new Date(comunicado.updatedAt))}
          </ThemedText>
          <ContadorLecturas comunicado={comunicado} />
        </Pressable>
        <View style={estilos.celdaMenu}>
          <MenuAcciones
            acciones={acciones}
            abierto={menuAbierto}
            onAbiertoChange={onMenuAbierto}
            onElegir={(clave) => {
              if (!ocupado) onElegir(clave);
            }}
          />
        </View>
      </ThemedView>
      {error ? <TextoError>{error}</TextoError> : null}
    </View>
  );
}

/** Contador de lecturas del doc: se dibuja con el EyeIcon de Phosphor,
 *  el lenguaje de iconos única de la app (el glifo 👁 del doc quedaba como
 *  emoji en el dispositivo). */
export function ContadorLecturas({
  comunicado,
  compacto = false,
}: {
  comunicado: Comunicado;
  /** Sin ancho fijo; libera espacio en el pie de la tarjeta móvil. */
  compacto?: boolean;
}) {
  const usuario = useSesionStore((s) => s.usuario);
  const visible =
    (usuario?.rol === 'ADMIN' && comunicado.tipo !== 'AVISO_DECANATO') ||
    comunicado.autorId === usuario?.id;
  if (!visible) return compacto ? null : <View style={{ width: 104 }} />;
  return (
    <View style={compacto ? estilos.contadorCompacto : estilos.contadorLecturas}>
      <EyeIcon size={12} color={colors.brand.primary} weight="bold" />
      <ThemedText variant="caption" weight="semibold" style={estilos.contadorTexto}>
        {comunicado.lecturasCount ?? 0}
      </ThemedText>
    </View>
  );
}

/** Estado para BadgeEstado (visual derivado, máscara del wire real). */
function estadoVisual(c: Comunicado): 'PUBLICADO' | 'PENDIENTE' | 'DEVUELTO' | 'BORRADOR' | 'ARCHIVADO' {
  if (esDevuelto(c)) return 'DEVUELTO';
  return c.estado;
}

/* ── Tarjeta móvil (doc: Estado+⋮ arriba, título, pie decanato/fecha/punto de lectura) ── */

function TarjetaCola({
  comunicado,
  audiencia,
  onAbrir,
  onMenu,
}: {
  comunicado: Comunicado;
  audiencia: string;
  onAbrir: () => void;
  onMenu: () => void;
}) {
  return (
    <ThemedView variant="card" style={estilos.tarjeta}>
      <View style={estilos.tarjetaCabe}>
        <BadgeEstado estado={estadoVisual(comunicado)} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Más acciones"
          hitSlop={spacing.sm}
          onPress={onMenu}>
          <PuntosTres />
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" onPress={onAbrir}>
        <View style={{ gap: 2 }}>
          <ThemedText variant="body" weight="semibold" numberOfLines={2}>
            {comunicado.titulo}
          </ThemedText>
          {esDevuelto(comunicado) ? (
            <ThemedText variant="caption" numberOfLines={2} style={estilos.motivo}>
              Devuelto: {comunicado.motivoRechazo}
            </ThemedText>
          ) : null}
        </View>
      </Pressable>
      <View style={estilos.tarjetaPie}>
        <ThemedText variant="caption" tone="secondary" numberOfLines={2} style={{ flexShrink: 1 }}>
          {`${audiencia} · ${FORMATO_FECHA_MEDIO.format(
            new Date(comunicado.updatedAt),
          )}`}
        </ThemedText>
        <ContadorLecturas comunicado={comunicado} compacto />
      </View>
    </ThemedView>
  );
}

/** El `⋮` local de la tarjeta móvil (sin menú: lo centraliza la hoja). */
function PuntosTres() {
  return (
    <View style={estilos.puntos}>
      <View style={estilos.punto} />
      <View style={estilos.punto} />
      <View style={estilos.punto} />
    </View>
  );
}

/** Cargando marcado por estructura (~cards listado), no texto plano. */
function EsqueletoCola({ esDesktop }: { esDesktop: boolean }) {
  return esDesktop ? (
    <SkeletonTabla
      filas={6}
      columnas={5}
      label="Cargando cola de comunicados"
      style={estilos.contenidoTabla}
    />
  ) : (
    <SkeletonLista
      tipo="tarjeta"
      filas={3}
      label="Cargando cola de comunicados"
      style={estilos.contenido}
    />
  );
}

const estilos = StyleSheet.create({
  contadorLecturas: {
    width: 104,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  contadorCompacto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  contadorTexto: {
    color: colors.brand.primary,
    fontVariant: ['tabular-nums'],
  },
  container: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  filtros: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  campoBusqueda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radius.md,
    paddingLeft: spacing.md,
    height: 44,
    backgroundColor: colors.bg.surface,
  },
  inputBusqueda: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
    fontFamily: fontFamily.regular,
    paddingVertical: 0,
    ...sinAnilloNativo,
  },
  botonLimpiar: { padding: spacing.sm },
  filaFiltrosAbajo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    // Aire entre la barra de filtros y la tabla (el contenido del FlatList
    // aporta su propio paddingTop encima).
    paddingBottom: spacing.sm,
  },
  selectDecanato: { minWidth: 200, maxWidth: 280, flexShrink: 1 },
  selectCarrera: { minWidth: 180, maxWidth: 260, flexShrink: 1 },
  selectPensum: { minWidth: 220, maxWidth: 300, flexShrink: 1 },
  selectTrimestre: { minWidth: 160, maxWidth: 220, flexShrink: 1 },
  selectEstado: { minWidth: 170, maxWidth: 220, flexShrink: 1 },
  selectCategoria: { minWidth: 160, maxWidth: 220, flexShrink: 1 },
  /** Pares en móvil (Estado+Categoría, Decanato+Trimestre sin Carrera o Carrera+Trimestre) al 50 % real. */
  selectMovil: {
    flexBasis: '48%',
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  /** Decanato (solo ADMIN) ocupa su fila en móvil únicamente cuando aparece Carrera, manteniendo Carrera+Trimestre en par. */
  selectMovilCompleto: {
    flexBasis: '100%',
    flexGrow: 1,
    minWidth: 0,
  },
  contenido: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  contenidoTabla: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    gap: spacing.sm,
    flexGrow: 1,
  },
  cabeceraTabla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  /** Bloque de datos de la cabecera: mismo rol que `filaContenido` en la
   *  fila (flex: 1 + gap md entre columnas). */
  cabeceraDatos: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  filaTabla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  filaContenido: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  celdaMenu: {
    width: 48,
    alignItems: 'flex-end',
  },
  filaEnVuelo: { opacity: 0.55 },
  motivo: { color: colors.status.danger },
  tarjeta: {
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  tarjetaCabe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  tarjetaPie: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  puntos: {
    flexDirection: 'row',
    gap: 3,
    padding: spacing.sm,
  },
  punto: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: colors.text.primary,
  },
  footer: {
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  pie: {
    paddingVertical: spacing.lg,
  },
});
