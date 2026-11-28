import { useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CheckCircleIcon,
  MagnifyingGlassIcon,
  PencilSimpleIcon,
  UserPlusIcon,
  UsersThreeIcon,
  XIcon,
} from 'phosphor-react-native';

import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import {
  totalUsuariosAdmin,
  useAdminUsuarios,
  useResumenRoles,
  PAGE_SIZE_ADMIN_USUARIOS,
} from '@/features/identidad/hooks/useAdminUsuarios';
import { useDecanatos } from '@/features/identidad/hooks/useDecanatos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { ROLES, type Rol, type UsuarioAdmin } from '@/features/identidad/types';
import { FORMATO_FECHA_MEDIO } from '@/shared/lib/formatos';
import { aplanarPaginas } from '@/shared/lib/paginar';
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue';
import {
  Celda,
  EmptyState,
  EstadoCentrado,
  PALETA_ESTADO_PUBLICACION,
  Select,
  SkeletonCard,
  SkeletonGroup,
  SkeletonTabla,
  TablaDatos,
  TextoError,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  fontFamily,
  radius,
  sinAnilloNativo,
  spacing,
  useEsDesktop,
  type ColumnaTabla,
  type OpcionSelect,
} from '@/shared/ui';
import { BadgeRol } from './BadgeRol';
import { useAtajosAdmin } from './useAtajosAdmin';

export interface AvisoUsuarios {
  tipo: 'creado' | 'actualizado';
  cedula: string;
}

export interface UsuariosSeccionProps {
  rolFiltro: Rol | '';
  onRolFiltro: (rol: Rol | '') => void;
  decanatoFiltro: number | null;
  onDecanatoFiltro: (decanatoId: number | null) => void;
  /** Resultado de la última creación/edición, transportado por la URL. */
  aviso: AvisoUsuarios | null;
  onDescartarAviso: () => void;
  onLimpiarFiltros: () => void;
  onNuevo: () => void;
  onEditar: (usuario: UsuarioAdmin) => void;
}

const COL_USUARIO: ColumnaTabla = { titulo: 'Usuario', flex: 2.0 };
const COL_CEDULA: ColumnaTabla = { titulo: 'Cédula', width: 115 };
const COL_ROL: ColumnaTabla = { titulo: 'Roles', flex: 1.5 };
const COL_DECANATO: ColumnaTabla = { titulo: 'Decanato', flex: 1.3 };
const COL_REGISTRO: ColumnaTabla = { titulo: 'Registro', width: 115 };
const COL_ACCION: ColumnaTabla = { titulo: '', width: 92, align: 'right' };

function perfilesOrdenados(item: UsuarioAdmin): { rol: Rol }[] {
  if (item.perfiles.length === 0) return [{ rol: item.rol }];
  return [...item.perfiles].sort((a, b) => Number(b.esPrincipal) - Number(a.esPrincipal));
}

function resumenDecanatos(item: UsuarioAdmin): string {
  const nombres: string[] = [];
  for (const p of item.perfiles) {
    if (p.decanatoNombre && !nombres.includes(p.decanatoNombre)) {
      nombres.push(p.decanatoNombre);
    }
  }
  if (nombres.length === 0 && item.decanatoNombre) {
    return item.decanatoNombre;
  }
  return nombres.length > 0 ? nombres.join(' · ') : '—';
}

const COLUMNAS: ColumnaTabla[] = [
  COL_USUARIO,
  COL_CEDULA,
  COL_ROL,
  COL_DECANATO,
  COL_REGISTRO,
  COL_ACCION,
];

function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return FORMATO_FECHA_MEDIO.format(fecha);
}

export function UsuariosSeccion({
  rolFiltro,
  onRolFiltro,
  decanatoFiltro,
  onDecanatoFiltro,
  aviso,
  onDescartarAviso,
  onLimpiarFiltros,
  onNuevo,
  onEditar,
}: UsuariosSeccionProps) {
  const insets = useSafeAreaInsets();
  const esDesktop = useEsDesktop();
  const actorId = useSesionStore((s) => s.usuario?.id);
  const decanatos = useDecanatos();
  const resumen = useResumenRoles();

  // Tras editar, la lista se abre filtrada por la cédula del usuario para
  // que el banner no hable de alguien que quedó en la página 12.
  const [textoBusqueda, setTextoBusqueda] = useState(
    aviso?.tipo === 'actualizado' ? aviso.cedula : '',
  );
  const busqueda = useDebouncedValue(textoBusqueda.trim(), 300);
  const [limite, setLimite] = useState<number>(PAGE_SIZE_ADMIN_USUARIOS);
  const busquedaRef = useRef<TextInput>(null);

  const query = useAdminUsuarios({
    q: busqueda || undefined,
    rol: rolFiltro || undefined,
    decanatoId: decanatoFiltro ?? undefined,
    limite,
  });

  useAtajosAdmin({
    onBuscar: () => busquedaRef.current?.focus(),
    onNuevo,
  });

  const usuarios = useMemo(
    () => aplanarPaginas(query.data?.pages),
    [query.data?.pages],
  );
  const total = totalUsuariosAdmin(query);
  const hayFiltros =
    textoBusqueda.trim().length > 0 || rolFiltro !== '' || decanatoFiltro !== null;

  const usuarioAviso = useMemo(() => {
    if (!aviso) return undefined;
    const buscada = aviso.cedula.toUpperCase();
    return usuarios.find((u) => u.cedula.toUpperCase() === buscada);
  }, [aviso, usuarios]);

  const bannerExito = aviso
    ? aviso.tipo === 'creado'
      ? `Usuario "${usuarioAviso?.nombre ?? aviso.cedula}" pre-aprovisionado.`
      : `Cambios guardados para "${usuarioAviso?.nombre ?? aviso.cedula}". Los cambios de perfiles aplican en su próximo inicio de sesión.`
    : null;

  const opcionesRol: OpcionSelect<Rol | ''>[] = useMemo(() => {
    const conteos = new Map((resumen.data?.porRol ?? []).map((i) => [i.rol, i.total]));
    return [
      {
        valor: '',
        etiqueta: 'Todos los roles',
        detalle:
          resumen.data === undefined ? undefined : String(resumen.data.totalUsuarios),
      },
      ...ROLES.map((r) => ({
        valor: r,
        etiqueta: etiquetaRol(r),
        detalle: conteos.has(r) ? String(conteos.get(r)) : undefined,
      })),
    ];
  }, [resumen.data]);

  const opcionesDecanato: OpcionSelect<number | null>[] = useMemo(
    () => [
      { valor: null, etiqueta: 'Todos los decanatos' },
      ...(decanatos.data ?? []).map((d) => ({ valor: d.id, etiqueta: d.nombre })),
    ],
    [decanatos.data],
  );

  const opcionesLimite: OpcionSelect<number>[] = useMemo(
    () => [
      { valor: 20, etiqueta: '20 por página' },
      { valor: 50, etiqueta: '50 por página' },
      { valor: 100, etiqueta: '100 por página' },
    ],
    [],
  );

  function limpiarFiltros() {
    setTextoBusqueda('');
    onLimpiarFiltros();
  }

  return (
    <ThemedView variant="base" style={estilos.raiz}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => {
              void query.refetch();
              void resumen.refetch();
            }}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        <View style={estilos.cabecera}>
          <ThemedText variant="caption" tone="secondary" style={estilos.resumenTexto}>
            {resumen.data
              ? `${resumen.data.totalUsuarios} cuentas registradas`
              : 'Directorio institucional'}
          </ThemedText>
          {esDesktop ? (
            <ThemedButton
              title="Nuevo usuario"
              size="sm"
              icon={<UserPlusIcon size={16} color={colors.text.onPrimary} weight="bold" />}
              onPress={onNuevo}
            />
          ) : null}
        </View>

        {bannerExito ? (
          <View style={estilos.bannerExito}>
            <CheckCircleIcon
              size={18}
              color={PALETA_ESTADO_PUBLICACION.PUBLICADO.color}
              weight="duotone"
            />
            <ThemedText variant="bodySm" style={estilos.bannerTexto}>
              {bannerExito}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Descartar aviso"
              hitSlop={spacing.sm}
              onPress={() => {
                if (aviso?.tipo === 'actualizado') setTextoBusqueda('');
                onDescartarAviso();
              }}>
              <XIcon size={16} color={PALETA_ESTADO_PUBLICACION.PUBLICADO.color} />
            </Pressable>
          </View>
        ) : null}

        <View style={estilos.barraFiltros}>
          <View style={[estilos.campoBusqueda, esDesktop && estilos.campoBusquedaDesktop]}>
            <MagnifyingGlassIcon size={18} color={colors.text.secondary} />
            <TextInput
              ref={busquedaRef}
              value={textoBusqueda}
              onChangeText={setTextoBusqueda}
              placeholder="Buscar por nombre, cédula o correo..."
              placeholderTextColor={colors.text.placeholder}
              autoCorrect={false}
              autoComplete="off"
              autoCapitalize="none"
              style={estilos.inputBusqueda}
              accessibilityLabel="Buscar usuarios"
            />
            {textoBusqueda.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Limpiar búsqueda"
                hitSlop={spacing.sm}
                style={estilos.botonLimpiarBusqueda}
                onPress={() => setTextoBusqueda('')}>
                <XIcon size={16} color={colors.text.secondary} />
              </Pressable>
            ) : null}
          </View>

          <View style={estilos.filaSelects}>
            <View style={[estilos.selectBox, !esDesktop && estilos.selectMovil]}>
              <Select<Rol | ''>
                valor={rolFiltro}
                opciones={opcionesRol}
                onChange={onRolFiltro}
                placeholder="Todos los roles"
                titulo="Filtrar por rol"
              />
            </View>
            <View style={[estilos.selectBox, !esDesktop && estilos.selectMovil]}>
              <Select<number | null>
                valor={decanatoFiltro}
                opciones={opcionesDecanato}
                onChange={onDecanatoFiltro}
                placeholder="Todos los decanatos"
                titulo="Filtrar por decanato"
              />
            </View>
            {hayFiltros ? (
              <ThemedButton
                title="Limpiar filtros"
                variant="ghost"
                size="sm"
                onPress={limpiarFiltros}
              />
            ) : null}
          </View>
        </View>

        {query.isPending ? (
          esDesktop ? (
            <SkeletonTabla
              filas={6}
              columnas={5}
              label="Cargando usuarios"
              style={estilos.esqueleto}
            />
          ) : (
            <SkeletonGroup label="Cargando usuarios" style={estilos.esqueleto}>
              {[0, 1, 2].map((idx) => (
                <SkeletonCard key={idx} largo={2} />
              ))}
            </SkeletonGroup>
          )
        ) : query.isError ? (
          <EstadoCentrado gap>
            <TextoError>No pudimos cargar el listado de usuarios.</TextoError>
            <ThemedButton
              title="Reintentar"
              variant="tonal"
              size="sm"
              onPress={() => void query.refetch()}
            />
          </EstadoCentrado>
        ) : usuarios.length === 0 ? (
          <ThemedView variant="card" style={estilos.vacioCard}>
            <EmptyState
              icon={<UsersThreeIcon size={36} color={colors.brand.primary} weight="duotone" />}
              title="Sin usuarios encontrados"
              message={
                hayFiltros
                  ? 'Prueba ajustando el texto de búsqueda o limpiando los filtros.'
                  : 'Aún no hay usuarios registrados.'
              }
              action={
                hayFiltros ? (
                  <ThemedButton
                    title="Limpiar filtros"
                    variant="tonal"
                    size="sm"
                    onPress={limpiarFiltros}
                  />
                ) : (
                  <ThemedButton
                    title="Nuevo usuario"
                    size="sm"
                    onPress={onNuevo}
                  />
                )
              }
            />
          </ThemedView>
        ) : esDesktop ? (
          <ThemedView variant="card" style={estilos.tablaCard}>
            <TablaDatos
              columnas={COLUMNAS}
              items={usuarios}
              keyExtractor={(item) => item.id}
              onFila={onEditar}
              maxAlto={esDesktop && Platform.OS === 'web' ? 560 : undefined}
              renderFila={(item) => {
                const esPropio = item.id === actorId;
                return (
                  <>
                    <Celda columna={COL_USUARIO}>
                      <View style={estilos.celdaUsuario}>
                        <View style={estilos.filaNombre}>
                          <ThemedText
                            variant="bodySm"
                            weight="semibold"
                            numberOfLines={1}
                            style={estilos.nombreTexto}>
                            {item.nombre}
                          </ThemedText>
                          {esPropio ? (
                            <View style={estilos.pillTu}>
                              <ThemedText
                                variant="caption"
                                weight="semibold"
                                style={estilos.pillTuTexto}>
                                Tú
                              </ThemedText>
                            </View>
                          ) : null}
                        </View>
                        <ThemedText
                          variant="caption"
                          tone="secondary"
                          numberOfLines={1}
                          style={estilos.nombreTexto}>
                          {item.email ?? 'Sin correo registrado'}
                        </ThemedText>
                      </View>
                    </Celda>
                    <Celda columna={COL_CEDULA}>
                      <ThemedText variant="bodySm" style={estilos.tabular}>
                        {item.cedula}
                      </ThemedText>
                    </Celda>
                    <Celda columna={COL_ROL}>
                      <View style={estilos.badgesLista}>
                        {perfilesOrdenados(item).map((p) => (
                          <BadgeRol key={p.rol} rol={p.rol} />
                        ))}
                      </View>
                    </Celda>
                    <Celda columna={COL_DECANATO}>
                      <ThemedText variant="bodySm" tone="secondary" numberOfLines={2}>
                        {resumenDecanatos(item)}
                      </ThemedText>
                    </Celda>
                    <Celda columna={COL_REGISTRO}>
                      <ThemedText variant="caption" tone="secondary">
                        {formatearFecha(item.createdAt)}
                      </ThemedText>
                    </Celda>
                    <Celda columna={COL_ACCION} style={estilos.celdaAccion}>
                      {Platform.OS === 'web' ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Editar a ${item.nombre}`}
                          onPress={() => onEditar(item)}
                          style={estilos.botonEditar}>
                          <PencilSimpleIcon
                            size={15}
                            color={colors.brand.primary}
                            weight="bold"
                          />
                          <ThemedText
                            variant="caption"
                            weight="semibold"
                            style={estilos.editarTexto}>
                            Editar
                          </ThemedText>
                        </Pressable>
                      ) : (
                        // En nativo toda la fila es tocable; repetir el
                        // control anidaría Pressables.
                        <View style={estilos.botonEditar}>
                          <PencilSimpleIcon
                            size={15}
                            color={colors.brand.primary}
                            weight="bold"
                          />
                          <ThemedText
                            variant="caption"
                            weight="semibold"
                            style={estilos.editarTexto}>
                            Editar
                          </ThemedText>
                        </View>
                      )}
                    </Celda>
                  </>
                );
              }}
            />
          </ThemedView>
        ) : (
          <View style={estilos.listaMovil}>
            {usuarios.map((item) => {
              const esPropio = item.id === actorId;
              return (
                <ThemedView key={item.id} variant="card" style={estilos.tarjetaMovil}>
                  <View style={estilos.tarjetaCabe}>
                    <View style={estilos.tarjetaTitulos}>
                      <View style={estilos.filaNombre}>
                        <ThemedText
                          variant="body"
                          weight="semibold"
                          numberOfLines={1}
                          style={estilos.nombreTexto}>
                          {item.nombre}
                        </ThemedText>
                        {esPropio ? (
                          <View style={estilos.pillTu}>
                            <ThemedText
                              variant="caption"
                              weight="semibold"
                              style={estilos.pillTuTexto}>
                              Tú
                            </ThemedText>
                          </View>
                        ) : null}
                      </View>
                      <ThemedText
                        variant="caption"
                        tone="secondary"
                        numberOfLines={1}
                        style={estilos.nombreTexto}>
                        {item.email ?? 'Sin correo registrado'}
                      </ThemedText>
                    </View>
                    <View style={estilos.badgesLista}>
                      {perfilesOrdenados(item).map((p) => (
                        <BadgeRol key={p.rol} rol={p.rol} />
                      ))}
                    </View>
                  </View>

                  <View style={estilos.tarjetaMeta}>
                    <ThemedText variant="caption" tone="secondary" style={estilos.tabular}>
                      {`Cédula: ${item.cedula}`}
                    </ThemedText>
                    <ThemedText variant="caption" tone="secondary">
                      {resumenDecanatos(item) !== '—'
                        ? `Decanatos: ${resumenDecanatos(item)}`
                        : 'Sin decanato'}
                    </ThemedText>
                    <ThemedText variant="caption" tone="tertiary">
                      {`Registro: ${formatearFecha(item.createdAt)}`}
                    </ThemedText>
                  </View>

                  <View style={estilos.tarjetaAccion}>
                    <ThemedButton
                      title="Editar"
                      variant="tonal"
                      size="sm"
                      icon={<PencilSimpleIcon size={15} color={colors.brand.primary} weight="bold" />}
                      onPress={() => onEditar(item)}
                    />
                  </View>
                </ThemedView>
              );
            })}
          </View>
        )}

        {!query.isPending && !query.isError && usuarios.length > 0 ? (
          <View style={estilos.paginacion}>
            <ThemedText variant="caption" tone="secondary" style={estilos.tabular}>
              {`Mostrando ${usuarios.length} de ${total} ${total === 1 ? 'usuario' : 'usuarios'}`}
            </ThemedText>
            <View style={estilos.paginacionAcciones}>
              <View style={estilos.limiteSelect}>
                <Select<number>
                  valor={limite}
                  opciones={opcionesLimite}
                  onChange={setLimite}
                  placeholder="Por página"
                  titulo="Filas por página"
                />
              </View>
              {query.hasNextPage ? (
                <ThemedButton
                  title="Cargar más"
                  variant="tonal"
                  size="sm"
                  loading={query.isFetchingNextPage}
                  onPress={() => void query.fetchNextPage()}
                />
              ) : null}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  resumenTexto: {
    flex: 1,
    minWidth: 160,
  },
  bannerExito: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: PALETA_ESTADO_PUBLICACION.PUBLICADO.bgLight,
    borderWidth: 1,
    borderColor: PALETA_ESTADO_PUBLICACION.PUBLICADO.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bannerTexto: {
    flex: 1,
    color: PALETA_ESTADO_PUBLICACION.PUBLICADO.color,
  },
  barraFiltros: {
    gap: spacing.sm,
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
  campoBusquedaDesktop: {
    maxWidth: 480,
  },
  inputBusqueda: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
    fontFamily: fontFamily.regular,
    paddingVertical: 0,
    ...sinAnilloNativo,
  },
  botonLimpiarBusqueda: {
    padding: spacing.sm,
  },
  filaSelects: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  selectBox: {
    minWidth: 190,
    maxWidth: 260,
    flexShrink: 1,
  },
  selectMovil: {
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: 0,
  },
  esqueleto: {
    gap: spacing.sm,
  },
  vacioCard: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  tablaCard: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: spacing.sm,
  },
  celdaUsuario: {
    // `alignSelf: 'stretch'` ocupa el ancho real de la columna: la celda
    // alinea a flex-start, así que sin esto el bloque crece con su contenido
    // y el texto largo se sale por encima de la columna vecina.
    alignSelf: 'stretch',
    gap: 2,
    minWidth: 0,
  },
  filaNombre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minWidth: 0,
  },
  // Nombre y correo truncan con elipsis (numberOfLines={1}) en vez de
  // desbordar: como flex item, el Text no baja de su min-content sin esto.
  nombreTexto: {
    flexShrink: 1,
    minWidth: 0,
  },
  badgesLista: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  pillTu: {
    flexShrink: 0,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  pillTuTexto: {
    color: colors.brand.primary,
  },
  // La celda de acciones no recorta: el anillo de foco del botón "Editar"
  // se dibuja fuera de la caja y quedaría cortado por el `overflow: hidden`
  // que `Celda` aplica por defecto.
  celdaAccion: {
    overflow: 'visible',
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  botonEditar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
  },
  editarTexto: {
    color: colors.brand.primary,
  },
  listaMovil: {
    gap: spacing.md,
  },
  tarjetaMovil: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
    gap: spacing.md,
  },
  tarjetaCabe: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  tarjetaTitulos: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  tarjetaMeta: {
    gap: 2,
  },
  tarjetaAccion: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  paginacion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  paginacionAcciones: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  limiteSelect: {
    minWidth: 150,
    maxWidth: 190,
  },
});
