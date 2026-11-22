import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CheckCircleIcon,
  PencilSimpleIcon,
  PlusIcon,
  UsersIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

import { SelectorFecha } from '@/features/calendario/components/SelectorFecha';
import { SelectorHora } from '@/features/calendario/components/SelectorHora';
import { BannerAlertaUrgente } from '@/features/comunicaciones/components/BannerAlertaUrgente';
import {
  MAX_MENSAJE_ALERTA,
  MAX_TITULO_ALERTA,
  PRESETS_VIGENCIA,
  calcularExpiraDesdePreset,
  formatearVigenciaAlerta,
  tieneErroresAlerta,
  validarFormularioAlerta,
  type PresetVigencia,
} from '@/features/comunicaciones/hooks/alertaVigencia';
import { useAlertasHistorial } from '@/features/comunicaciones/hooks/useAlertasHistorial';
import {
  useCrearAlerta,
  useEditarAlerta,
  useResolverAlerta,
} from '@/features/comunicaciones/hooks/useMutacionesAlerta';
import type { Alerta } from '@/features/comunicaciones/types';
import { ApiError } from '@/shared/api/axios';
import { FORMATO_FECHA_MEDIO } from '@/shared/lib/formatos';
import { aplanarPaginasConTotal } from '@/shared/lib/paginar';
import { useRefrescarQueries } from '@/shared/lib/useRefrescarQueries';
import { haceRelativo } from '@/shared/lib/tiempo';
import {
  Card,
  Chip,
  EmptyState,
  ModalConfirmacion,
  Skeleton,
  SkeletonGroup,
  TextField,
  TextoError,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  layout,
  radius,
  spacing,
  useBreakpoint,
} from '@/shared/ui';



type ModoFormulario =
  | { tipo: 'cerrado' }
  | { tipo: 'crear' }
  | { tipo: 'editar'; alerta: Alerta };

function mensajeDeError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

/**
 * Sección exclusiva de ADMIN en Gestión: emisión rápida de Alertas Urgentes
 * en 1 paso (sin borrador ni revisión), edición, resolución inmediata y
 * métricas de confirmación de lectura.
 */
export function AlertasSeccion() {
  const insets = useSafeAreaInsets();
  const breakpoint = useBreakpoint();
  const esMovil = breakpoint === 'movil';
  const historial = useAlertasHistorial(true);
  const crearMut = useCrearAlerta();
  const editarMut = useEditarAlerta();
  const resolverMut = useResolverAlerta();
  const { refrescando, refrescar } = useRefrescarQueries();

  const [modo, setModo] = useState<ModoFormulario>({ tipo: 'cerrado' });
  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [preset, setPreset] = useState<PresetVigencia>('4h');
  const [expiraAt, setExpiraAt] = useState<Date>(() => calcularExpiraDesdePreset('4h'));
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);
  const [confirmarEmision, setConfirmarEmision] = useState(false);
  const [alertaAResolver, setAlertaAResolver] = useState<Alerta | null>(null);
  const [errorResolver, setErrorResolver] = useState<string | null>(null);

  const items = useMemo(
    () => aplanarPaginasConTotal(historial.data?.pages),
    [historial.data],
  );
  const audienciaGlobal = historial.data?.pages[0]?.audienciaTotal ?? 0;

  /**
   * Objeto real del banner para el editor: la vista previa usa el mismo
   * componente que verá la comunidad, así que no puede mentir.
   */
  const vistaPrevia = useMemo<Alerta>(
    () => ({
      id: 'vista-previa',
      titulo: titulo.trim() || 'Título de la alerta',
      mensaje: mensaje.trim() || 'Aquí se leerá el mensaje que reciba la comunidad.',
      autorId: '',
      autorNombre: '',
      expiraAt: expiraAt.toISOString(),
      resueltaAt: null,
      resueltaPor: null,
      estado: 'ACTIVA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      confirmada: false,
    }),
    [titulo, mensaje, expiraAt],
  );

  const activas = useMemo(
    () => items.filter((a) => a.estado === 'ACTIVA'),
    [items],
  );
  const historicas = useMemo(
    () => items.filter((a) => a.estado !== 'ACTIVA'),
    [items],
  );

  const expiraCambio =
    modo.tipo !== 'editar' ||
    expiraAt.getTime() !== new Date(modo.alerta.expiraAt).getTime();

  const errores = useMemo(() => {
    const base = validarFormularioAlerta({ titulo, mensaje, expiraAt });
    if (!expiraCambio) {
      delete base.expiraAt;
    }
    return base;
  }, [titulo, mensaje, expiraAt, expiraCambio]);
  const erroresVisibles = intentoEnvio ? errores : {};
  const enviando = crearMut.isPending || editarMut.isPending;

  function abrirCreacion() {
    setModo({ tipo: 'crear' });
    setTitulo('');
    setMensaje('');
    setPreset('4h');
    setExpiraAt(calcularExpiraDesdePreset('4h'));
    setIntentoEnvio(false);
    setErrorForm(null);
  }

  function abrirEdicion(alerta: Alerta) {
    setModo({ tipo: 'editar', alerta });
    setTitulo(alerta.titulo);
    setMensaje(alerta.mensaje);
    setPreset('personalizada');
    setExpiraAt(new Date(alerta.expiraAt));
    setIntentoEnvio(false);
    setErrorForm(null);
  }

  function cerrarFormulario() {
    if (enviando) return;
    setModo({ tipo: 'cerrado' });
    setIntentoEnvio(false);
    setErrorForm(null);
    setConfirmarEmision(false);
  }

  function seleccionarPreset(nuevo: PresetVigencia) {
    setPreset(nuevo);
    if (nuevo !== 'personalizada') {
      setExpiraAt(calcularExpiraDesdePreset(nuevo));
    }
  }

  async function manejarSubmit() {
    setIntentoEnvio(true);
    setErrorForm(null);
    if (tieneErroresAlerta(errores)) return;

    if (modo.tipo === 'crear') {
      setConfirmarEmision(true);
      return;
    }
    if (modo.tipo === 'editar') {
      try {
        await editarMut.mutateAsync({
          id: modo.alerta.id,
          input: {
            titulo: titulo.trim(),
            mensaje: mensaje.trim(),
            ...(expiraCambio ? { expiraAt: expiraAt.toISOString() } : {}),
          },
        });
        cerrarFormulario();
      } catch (err) {
        setErrorForm(mensajeDeError(err, 'No se pudo actualizar la alerta.'));
      }
    }
  }

  async function ejecutarCreacion() {
    if (crearMut.isPending) return;
    setErrorForm(null);
    try {
      await crearMut.mutateAsync({
        titulo: titulo.trim(),
        mensaje: mensaje.trim(),
        expiraAt: expiraAt.toISOString(),
      });
      setConfirmarEmision(false);
      cerrarFormulario();
    } catch (err) {
      setConfirmarEmision(false);
      setErrorForm(mensajeDeError(err, 'No se pudo emitir la alerta urgente.'));
    }
  }

  async function ejecutarResolver() {
    if (!alertaAResolver || resolverMut.isPending) return;
    setErrorResolver(null);
    try {
      await resolverMut.mutateAsync(alertaAResolver.id);
      setAlertaAResolver(null);
    } catch (err) {
      // El diálogo se queda abierto: el error y la alerta elegida siguen a
      // la vista, sin obligar a buscarla otra vez en la lista.
      setErrorResolver(mensajeDeError(err, 'No se pudo resolver la alerta.'));
    }
  }

  return (
    <ThemedView variant="base" style={estilos.pane}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={() => void refrescar([['alertas']])}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        <View style={estilos.contenedor}>
          {/* ── Cabecera ── */}
          <View style={[estilos.cabecera, esMovil && estilos.cabeceraMovil]}>
            <View style={estilos.cabeceraTexto}>
              <ThemedText variant="title" weight="semibold">
                Alertas urgentes
              </ThemedText>
              <ThemedText variant="bodySm" tone="secondary">
                Notificación prioritaria global a toda la comunidad UNIMAR
              </ThemedText>
            </View>
            {modo.tipo === 'cerrado' ? (
              <ThemedButton
                title="Emitir alerta"
                variant="primary"
                size="sm"
                icon={<PlusIcon size={16} color={colors.alerta.onSolid} weight="bold" />}
                onPress={abrirCreacion}
                style={[estilos.botonAlerta, esMovil && estilos.botonAnchoCompleto]}
              />
            ) : null}
          </View>

          {/* ── Formulario 1 paso (crear o editar) ── */}
          {modo.tipo !== 'cerrado' ? (
            <Card style={estilos.formCard}>
              <View style={estilos.formCabecera}>
                <WarningCircleIcon size={20} color={colors.alerta.ink} weight="fill" />
                <ThemedText variant="subtitle" weight="semibold">
                  {modo.tipo === 'crear' ? 'Emitir alerta urgente' : 'Editar alerta activa'}
                </ThemedText>
              </View>

              <TextField
                label="Título"
                placeholder="Ej. Clases presenciales suspendidas hoy"
                value={titulo}
                onChangeText={setTitulo}
                maxLength={MAX_TITULO_ALERTA}
                editable={!enviando}
                hint={`${titulo.trim().length}/${MAX_TITULO_ALERTA} caracteres (mín. 5)`}
                error={erroresVisibles.titulo}
              />

              <TextField
                label="Mensaje"
                placeholder="Describe brevemente la situación y las indicaciones para la comunidad..."
                value={mensaje}
                onChangeText={setMensaje}
                maxLength={MAX_MENSAJE_ALERTA}
                multiline
                textAlignVertical="top"
                editable={!enviando}
                style={estilos.textarea}
                hint={`${mensaje.trim().length}/${MAX_MENSAJE_ALERTA} caracteres (mín. 10)`}
                error={erroresVisibles.mensaje}
              />

              <View style={estilos.bloqueVigencia}>
                <ThemedText variant="bodySm" weight="medium">
                  Vigencia de la alerta
                </ThemedText>
                <View style={estilos.chipsVigencia}>
                  {PRESETS_VIGENCIA.map((p) => (
                    <Chip
                      key={p.clave}
                      size="sm"
                      tono="alerta"
                      etiqueta={p.etiqueta}
                      activa={preset === p.clave}
                      disabled={enviando}
                      onPress={() => seleccionarPreset(p.clave)}
                    />
                  ))}
                </View>

                {preset === 'personalizada' ? (
                  <View style={[estilos.filaPickers, esMovil && estilos.filaPickersMovil]}>
                    <View style={estilos.pickerItem}>
                      <SelectorFecha
                        etiqueta="Fecha de fin"
                        fecha={expiraAt}
                        disabled={enviando}
                        onChange={setExpiraAt}
                      />
                    </View>
                    <View style={estilos.pickerItem}>
                      <SelectorHora
                        etiqueta="Hora de fin"
                        valor={expiraAt}
                        idPrueba="alerta-hora-fin"
                        disabled={enviando}
                        onChange={setExpiraAt}
                      />
                    </View>
                  </View>
                ) : null}

                {erroresVisibles.expiraAt ? (
                  <ThemedText variant="caption" style={estilos.textoErrorCampo}>
                    {erroresVisibles.expiraAt}
                  </ThemedText>
                ) : null}
              </View>

              <View style={estilos.bloqueVistaPrevia}>
                <ThemedText variant="caption" weight="semibold" tone="secondary">
                  VISTA PREVIA PARA LA COMUNIDAD
                </ThemedText>
                <BannerAlertaUrgente
                  alertas={[vistaPrevia]}
                  onPresionar={() => {}}
                  interactiva={false}
                />
                <View style={estilos.notaAlcance}>
                  <UsersIcon size={14} color={colors.text.secondary} />
                  <ThemedText variant="caption" tone="secondary" style={estilos.notaTexto}>
                    Se enviará como notificación prioritaria a toda la comunidad
                    UNIMAR y aparecerá al abrir la app.
                  </ThemedText>
                </View>
              </View>

              {errorForm ? (
                <TextoError>{errorForm}</TextoError>
              ) : null}

              <View style={[estilos.accionesForm, esMovil && estilos.accionesFormMovil]}>
                <ThemedButton
                  title="Cancelar"
                  variant="ghost"
                  size="sm"
                  disabled={enviando}
                  onPress={cerrarFormulario}
                  style={esMovil ? estilos.botonAnchoCompleto : undefined}
                />
                <ThemedButton
                  title={
                    modo.tipo === 'crear' ? 'Emitir alerta urgente' : 'Guardar cambios'
                  }
                  variant="primary"
                  size="sm"
                  loading={enviando}
                  disabled={enviando}
                  onPress={() => {
                    void manejarSubmit();
                  }}
                  style={[
                    modo.tipo === 'crear' ? estilos.botonAlerta : undefined,
                    esMovil && estilos.botonAnchoCompleto,
                  ]}
                />
              </View>
            </Card>
          ) : null}

          {errorResolver && !alertaAResolver ? <TextoError>{errorResolver}</TextoError> : null}

          {/* ── Estado de carga / error ── */}
          {historial.isPending ? (
            <SkeletonGroup label="Cargando alertas">
              <Skeleton style={estilos.skeletonCard} />
              <Skeleton style={estilos.skeletonCard} />
            </SkeletonGroup>
          ) : historial.isError && !historial.data ? (
            <EmptyState
              icon={<WarningCircleIcon size={32} color={colors.status.danger} />}
              title="No se pudieron cargar las alertas"
              message={historial.error.message}
              action={
                <ThemedButton
                  title="Reintentar"
                  variant="tonal"
                  size="sm"
                  onPress={() => void historial.refetch()}
                />
              }
            />
          ) : (
            <>
              {/* ── Bloque 1: Alertas activas ahora ── */}
              <View style={estilos.seccion}>
                <ThemedText variant="subtitle" weight="semibold">
                  Activas ahora ({activas.length})
                </ThemedText>
                {activas.length === 0 ? (
                  <Card>
                    <ThemedText variant="bodySm" tone="secondary">
                      No hay alertas urgentes vigentes en este momento.
                    </ThemedText>
                  </Card>
                ) : (
                  <View style={estilos.lista}>
                    {activas.map((alerta) => (
                      <TarjetaAlertaActiva
                        key={alerta.id}
                        alerta={alerta}
                        audienciaFallback={audienciaGlobal}
                        esMovil={esMovil}
                        onEditar={() => abrirEdicion(alerta)}
                        onResolver={() => {
                          setErrorResolver(null);
                          setAlertaAResolver(alerta);
                        }}
                      />
                    ))}
                  </View>
                )}
              </View>

              {/* ── Bloque 3: Historial ── */}
              <View style={estilos.seccion}>
                <ThemedText variant="subtitle" weight="semibold">
                  {historicas.length > 0
                    ? `Historial (${historicas.length}${historial.hasNextPage ? '+' : ''})`
                    : 'Historial'}
                </ThemedText>
                {historicas.length === 0 && !historial.hasNextPage ? (
                  <EmptyState
                    title="Sin alertas anteriores"
                    message="Aquí aparecerán las alertas resueltas o expiradas con su alcance."
                  />
                ) : (
                  <View style={estilos.lista}>
                    {historicas.map((alerta) => (
                      <TarjetaAlertaHistorica
                        key={alerta.id}
                        alerta={alerta}
                        audienciaFallback={audienciaGlobal}
                      />
                    ))}
                  </View>
                )}

                {historial.hasNextPage ? (
                  <View style={estilos.paginarWrap}>
                    <ThemedButton
                      title={historial.isFetchingNextPage ? 'Cargando…' : 'Cargar más'}
                      variant="tonal"
                      size="sm"
                      disabled={historial.isFetchingNextPage}
                      onPress={() => void historial.fetchNextPage()}
                      icon={
                        historial.isFetchingNextPage ? (
                          <ActivityIndicator size="small" color={colors.brand.primary} />
                        ) : undefined
                      }
                    />
                  </View>
                ) : null}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <ModalConfirmacion
        visible={confirmarEmision}
        titulo="Emitir alerta urgente"
        mensaje="Esta alerta enviará una notificación prioritaria a toda la comunidad UNIMAR y aparecerá al abrir la app. ¿Emitir ahora?"
        textoConfirmar="Emitir ahora"
        tonoAlerta
        cargando={crearMut.isPending}
        onConfirmar={() => {
          void ejecutarCreacion();
        }}
        onCancelar={() => {
          if (!crearMut.isPending) setConfirmarEmision(false);
        }}
      />

      <ModalConfirmacion
        visible={alertaAResolver !== null}
        titulo="Resolver alerta ahora"
        mensaje={`La alerta "${alertaAResolver?.titulo ?? ''}" dejará de mostrarse de inmediato en Inicio y no volverá a bloquear a ningún usuario.`}
        textoConfirmar="Resolver ahora"
        destructive
        cargando={resolverMut.isPending}
        error={errorResolver}
        onConfirmar={() => {
          void ejecutarResolver();
        }}
        onCancelar={() => {
          if (!resolverMut.isPending) {
            setAlertaAResolver(null);
            setErrorResolver(null);
          }
        }}
      />
    </ThemedView>
  );
}

function TarjetaAlertaActiva({
  alerta,
  audienciaFallback,
  esMovil,
  onEditar,
  onResolver,
}: {
  alerta: Alerta;
  audienciaFallback: number;
  esMovil: boolean;
  onEditar: () => void;
  onResolver: () => void;
}) {
  const confirmaciones = alerta.confirmacionesCount ?? 0;
  const audiencia = alerta.audienciaTotal ?? audienciaFallback;
  const porcentaje =
    audiencia > 0 ? Math.min(100, Math.round((confirmaciones / audiencia) * 100)) : 0;

  return (
    <View style={estilos.activaCard}>
      <View style={estilos.activaFranja} />
      <View style={estilos.activaCuerpo}>
        <View style={estilos.filaBadges}>
          <View style={estilos.pillActiva}>
            <WarningCircleIcon size={14} color={colors.alerta.ink} weight="fill" />
            <ThemedText variant="caption" weight="semibold" style={estilos.pillActivaTexto}>
              Activa
            </ThemedText>
          </View>
          <ThemedText variant="caption" weight="medium" style={estilos.pillActivaTexto}>
            {formatearVigenciaAlerta(alerta.expiraAt)}
          </ThemedText>
        </View>

        <ThemedText variant="subtitle" weight="semibold">
          {alerta.titulo}
        </ThemedText>
        <ThemedText variant="bodySm" tone="secondary">
          {alerta.mensaje}
        </ThemedText>

        <View style={estilos.metricaBloque}>
          <View style={estilos.metricaFila}>
            <UsersIcon size={14} color={colors.alerta.ink} />
            <ThemedText
              variant="caption"
              weight="medium"
              style={estilos.pillActivaTexto}
              numberOfLines={2}>
              {confirmaciones} de {audiencia} confirmaron lectura
            </ThemedText>
            <View style={estilos.espaciador} />
            <ThemedText variant="bodySm" weight="semibold" style={estilos.metricaCifra}>
              {`${porcentaje}%`}
            </ThemedText>
          </View>
          <View style={estilos.barraTrack}>
            {porcentaje > 0 ? (
              <View style={[estilos.barraFill, { width: `${porcentaje}%` }]} />
            ) : null}
          </View>
        </View>

        <View style={[estilos.accionesActiva, esMovil && estilos.accionesActivaMovil]}>
          <ThemedButton
            title="Editar"
            variant="secondary"
            size="sm"
            icon={<PencilSimpleIcon size={15} color={colors.text.primary} weight="bold" />}
            onPress={onEditar}
            style={esMovil ? estilos.botonAnchoCompleto : undefined}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Resolver alerta ${alerta.titulo}`}
            onPress={onResolver}
            style={({ pressed }) => [
              estilos.botonResolver,
              esMovil && estilos.botonAnchoCompleto,
              pressed && { opacity: 0.85 },
            ]}>
            <CheckCircleIcon size={16} color={colors.white} weight="bold" />
            <ThemedText variant="bodySm" weight="semibold" style={{ color: colors.white }}>
              Resolver ahora
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function TarjetaAlertaHistorica({
  alerta,
  audienciaFallback,
}: {
  alerta: Alerta;
  audienciaFallback: number;
}) {
  const resuelta = alerta.estado === 'RESUELTA';
  const confirmaciones = alerta.confirmacionesCount ?? 0;
  const audiencia = alerta.audienciaTotal ?? audienciaFallback;

  return (
    <Card style={estilos.historialCard}>
      <View style={estilos.filaBadges}>
        <View style={[estilos.pillEstado, resuelta ? estilos.pillResuelta : estilos.pillExpirada]}>
          <ThemedText
            variant="caption"
            weight="semibold"
            style={{ color: resuelta ? '#065F46' : '#475569' }}>
            {resuelta ? 'Resuelta' : 'Expirada'}
          </ThemedText>
        </View>
        <ThemedText variant="caption" tone="secondary">
          {FORMATO_FECHA_MEDIO.format(new Date(alerta.createdAt))} · {haceRelativo(alerta.createdAt)}
        </ThemedText>
      </View>

      <ThemedText variant="body" weight="semibold">
        {alerta.titulo}
      </ThemedText>
      <ThemedText variant="bodySm" tone="secondary" numberOfLines={3}>
        {alerta.mensaje}
      </ThemedText>
      <ThemedText variant="caption" tone="secondary">
        Emitida por {alerta.autorNombre} · {confirmaciones} de {audiencia} confirmaciones
      </ThemedText>
    </Card>
  );
}

const estilos = StyleSheet.create({
  pane: { flex: 1, backgroundColor: colors.bg.canvas },
  scroll: { padding: spacing.lg },
  contenedor: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    gap: spacing.xl,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cabeceraMovil: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  cabeceraTexto: {
    flex: 1,
    gap: 2,
  },
  botonAlerta: {
    backgroundColor: colors.alerta.solid,
  },
  botonAnchoCompleto: {
    width: '100%',
  },
  formCard: {
    gap: spacing.md,
  },
  formCabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  textarea: {
    minHeight: 110,
  },
  bloqueVigencia: {
    gap: spacing.sm,
  },
  chipsVigencia: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filaPickers: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  filaPickersMovil: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  pickerItem: {
    flex: 1,
  },
  bloqueVistaPrevia: {
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.md,
  },
  notaAlcance: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  notaTexto: {
    flex: 1,
  },
  textoErrorCampo: {
    color: colors.status.danger,
  },
  accionesForm: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  /** En móvil la fila no cabe (a 360 dp se salía de la tarjeta): se apila. */
  accionesFormMovil: {
    flexDirection: 'column-reverse',
    alignItems: 'stretch',
  },
  seccion: {
    gap: spacing.md,
  },
  lista: {
    gap: spacing.md,
  },
  skeletonCard: {
    height: 140,
    borderRadius: radius.card,
  },
  activaCard: {
    flexDirection: 'row',
    backgroundColor: colors.alerta.tint,
    borderWidth: 1,
    borderColor: colors.alerta.border,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  activaFranja: {
    width: 3,
    backgroundColor: colors.alerta.solid,
  },
  activaCuerpo: {
    flex: 1,
    minWidth: 0,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  filaBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pillActiva: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.alerta.pill,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillActivaTexto: {
    color: colors.alerta.ink,
  },
  metricaBloque: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  metricaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metricaCifra: {
    color: colors.alerta.ink,
    fontVariant: ['tabular-nums'],
  },
  espaciador: { flex: 1 },
  barraTrack: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.alerta.pill,
    overflow: 'hidden',
  },
  barraFill: {
    height: '100%',
    // El mínimo lo pone el porcentaje: 0% = pista vacía, >0 siempre se ve.
    minWidth: 4,
    backgroundColor: colors.alerta.solid,
    borderRadius: radius.pill,
  },
  accionesActiva: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  accionesActivaMovil: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  botonResolver: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.status.danger,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 40,
  },
  historialCard: {
    gap: spacing.xs,
  },
  pillEstado: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 2,
  },
  pillResuelta: {
    backgroundColor: '#D1FAE5',
  },
  pillExpirada: {
    backgroundColor: '#F1F5F9',
  },
  paginarWrap: {
    alignItems: 'center',
  },
});
