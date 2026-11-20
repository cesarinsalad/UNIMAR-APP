import { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeftIcon, BellIcon, LockSimpleIcon } from 'phosphor-react-native';

import {
  crearEvento,
  editarEvento,
  type InputEvento,
} from '@/features/calendario/api/eventos.api';
import {
  ajustarDiaCompleto,
  audienciaParaEvento,
  finPredeterminado,
  mensajeErrorEvento,
  notaRecordatorioEstandar,
  nuevaFechaSana,
  sincronizarCambioFecha,
  sincronizarCambioHoraInicio,
  tieneErroresEvento,
  validarFormularioEvento,
} from '@/features/calendario/hooks/formulario-evento';
import { SelectorFecha } from '@/features/calendario/components/SelectorFecha';
import { SelectorHora } from '@/features/calendario/components/SelectorHora';
import { useMutacionEvento } from '@/features/calendario/hooks/useMutacionEvento';
import { useEventoDetalle } from '@/features/calendario/hooks/useEventoDetalle';
import type { TipoEvento } from '@/features/calendario/types';
import { SelectorAudiencia } from '@/features/comunicaciones/components/SelectorAudiencia';
import { useDecanatos } from '@/features/identidad/hooks/useDecanatos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import type { Rol } from '@/features/identidad/types';
import {
  BotonCircular,
  Card,
  Select,
  SelectTrigger,
  TextField,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  layout,
  radius,
  spacing,
} from '@/shared/ui';
import { volverA } from '@/shared/lib/navegacion';

/**
 * Formulario crear/editar evento de la pantalla móvil (/eventos/nuevo).
 * El mismo screen sirve de editor via `?id=`; en edición el tipo se
 * congela (el contrato no deja cambiarlo).
 */

/**
 * Origen del formulario: en nativo se llega desde la Agenda (pestaña) y
 * desde la hoja de evento; en web el staff solo entra por URL, así que la
 * casa es la consola (la compuerta web rebotaría la Agenda a /gestion).
 */
const ORIGEN_EVENTOS: Parameters<typeof volverA>[0] =
  Platform.OS === 'web' ? '/gestion?seccion=eventos' : '/calendario';

/** Tipos ofrecidos en el formulario según el rol del usuario. */
function tiposDisponibles(rol: Rol | undefined): TipoEvento[] {
  if (rol === 'ADMIN') return ['PERSONAL', 'OFICIAL', 'INSTITUCIONAL', 'FERIADO'];
  if (rol === 'COMUNICADOR') return ['PERSONAL', 'OFICIAL'];
  return ['PERSONAL'];
}

const ETIQUETA_TIPO: Record<TipoEvento, string> = {
  PERSONAL: 'Personal (solo tú lo ves)',
  OFICIAL: 'Oficial (para una audiencia)',
  INSTITUCIONAL: 'Institucional (fecha fija del campus)',
  FERIADO: 'Feriado (día no laborable)',
};

export default function FormularioEventoScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const esEdicion = Boolean(id);
  const detalle = useEventoDetalle(id ?? 'nuevo');
  const decanatos = useDecanatos();
  const usuario = useSesionStore((s) => s.usuario);
  const insets = useSafeAreaInsets();

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [lugar, setLugar] = useState('');
  const [conFin, setConFin] = useState(true);
  const [diaCompleto, setDiaCompleto] = useState(false);
  const [seleccion, setSeleccion] = useState<number[] | null>(null);
  const [tocado, setTocado] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  // Elección de tipo (UI): por defecto PERSONAL para todos; oficiales solo
  // COMUNICADOR/ADMIN; INSTITUCIONAL/FERIADO solo ADMIN (calendario
  // académico, sin audiencia); en edición se congela (contrato lo prohíbe
  // cambiar).
  const [tipo, setTipo] = useState<TipoEvento>('PERSONAL');

  const [inicio, setInicio] = useState<Date>(() => nuevaFechaSana());
  const [fin, setFin] = useState<Date | null>(() => finPredeterminado(nuevaFechaSana()));
  const hidratadoIdRef = useRef<string | null>(null);

  const crear = useMutacionEvento(crearEvento);
  const editar = useMutacionEvento((patch: Omit<Partial<InputEvento>, 'tipo'>) =>
    editarEvento(id!, patch),
  );

  useEffect(() => {
    const evento = detalle.data;
    if (esEdicion && evento && hidratadoIdRef.current !== evento.id) {
      hidratadoIdRef.current = evento.id;
      setTitulo(evento.titulo);
      setDescripcion(evento.descripcion ?? '');
      setLugar(evento.lugar ?? '');
      setTipo(evento.tipo);
      setDiaCompleto(evento.diaCompleto);
      setInicio(new Date(evento.inicioAt));
      if (evento.finAt) {
        setFin(new Date(evento.finAt));
        setConFin(true);
      } else {
        setFin(null);
        setConFin(false);
      }
      setSeleccion(evento.decanatoIds);
    }
  }, [esEdicion, detalle.data]);

  const puedeElegirTipo = usuario !== null && usuario.rol !== 'ESTUDIANTE' && !esEdicion;
  const errores = validarFormularioEvento({
    titulo,
    descripcion,
    lugar: lugar.length > 0 ? lugar : null,
    inicio,
    fin: conFin ? fin : null,
  });

  function aplicarDiaCompleto(activo: boolean) {
    const { inicio: nuevoInicio, fin: nuevoFin } = ajustarDiaCompleto(inicio, fin, activo);
    setDiaCompleto(activo);
    setInicio(nuevoInicio);
    setFin(nuevoFin);
  }

  async function guardar() {
    setTocado(true);
    setErrorServidor(null);
    const err = validarFormularioEvento({
      titulo,
      descripcion,
      lugar: lugar.length > 0 ? lugar : null,
      inicio,
      fin: conFin ? fin : null,
    });
    if (tieneErroresEvento(err) || !usuario) return;

    const audiencia = audienciaParaEvento(
      usuario.rol,
      tipo,
      usuario.decanato_id,
      seleccion,
    );

    const payload: InputEvento = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      tipo,
      inicioAt: inicio.toISOString(),
      finAt: conFin ? (fin ?? finPredeterminado(inicio)).toISOString() : null,
      diaCompleto,
      lugar: lugar.trim().length > 0 ? lugar.trim() : null,
      decanatoIds: audiencia,
    };

    try {
      if (esEdicion) {
        const { tipo: _intocable, ...soloEditable } = payload;
        if (conFin === false) {
          soloEditable.finAt = null;
        }
        await editar.mutateAsync(soloEditable);
      } else {
        await crear.mutateAsync(payload);
      }
      volverA(ORIGEN_EVENTOS);
    } catch (e) {
      setErrorServidor(mensajeErrorEvento(e));
    }
  }

  if (esEdicion && detalle.isPending) {
    return (
      <ThemedView variant="base" style={estilos.centro}>
        <ThemedText tone="secondary">Cargando evento...</ThemedText>
      </ThemedView>
    );
  }

  if (esEdicion && detalle.isError) {
    return (
      <ThemedView variant="base" style={estilos.centro}>
        <ThemedText tone="secondary">
          No pudimos cargar la información de este evento. Revisa tu conexión e inténtalo de nuevo.
        </ThemedText>
      </ThemedView>
    );
  }

  const pendiente = crear.isPending || editar.isPending;
  const decanatoUsuarioNombre =
    (decanatos.data ?? []).find((d) => d.id === usuario?.decanato_id)?.nombre ?? null;

  function seleccionEfectiva(): number[] | null {
    if (tipo !== 'OFICIAL') return null;
    if (usuario?.rol === 'COMUNICADOR') {
      return usuario.decanato_id !== null ? [usuario.decanato_id] : null;
    }
    return seleccion ?? [];
  }

  return (
    // View plano (no SafeAreaView): el inset superior es de la
    // BarraInstitucional fuera del Stack — SafeAreaView lo duplicaría
    // como franja canvas fija bajo la barra azul. El inferior se suma
    // al scroll para respetar el nav del sistema.
    <View style={estilos.safe}>
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView style={estilos.flex} behavior="padding">
        <ScrollView
          contentContainerStyle={[
            estilos.scroll,
            {
              paddingBottom: spacing.lg + Math.max(insets.bottom, spacing.lg),
              alignSelf: 'center',
              width: '100%',
              maxWidth: layout.maxContentWidth,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={estilos.cabecera}>
            <BotonCircular label="Volver" onPress={() => volverA(ORIGEN_EVENTOS)}>
              <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
            </BotonCircular>
            <ThemedText variant="subtitle" weight="semibold" style={estilos.tituloFecha}>
              {tituloFecha(inicio)}
            </ThemedText>
            <View style={estilos.espacioSimetrico} />
          </View>

          <Card padding="md" style={estilos.tarjeta}>
            <View style={estilos.cabeceraTarjeta}>
              <ThemedText variant="subtitle" weight="semibold">
                Información del evento
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                Qué se realizará y dónde
              </ThemedText>
            </View>

            <TextField
              label="Título"
              value={titulo}
              onChangeText={setTitulo}
              maxLength={200}
              editable={!pendiente}
              placeholder="Ej. Examen Circuitos Eléctricos"
              error={tocado ? errores.titulo ?? undefined : undefined}
            />

            {puedeElegirTipo ? (
              <Campo label="Tipo de evento">
                <Select<TipoEvento>
                  valor={tipo}
                  opciones={tiposDisponibles(usuario?.rol).map((t) => ({
                    valor: t,
                    etiqueta: ETIQUETA_TIPO[t],
                  }))}
                  onChange={setTipo}
                  titulo="Tipo de evento"
                />
              </Campo>
            ) : esEdicion ? (
              <Campo label="Tipo de evento">
                <SelectTrigger
                  etiqueta={ETIQUETA_TIPO[tipo]}
                  disabled
                  onPress={() => undefined}
                  accessibilityLabel={`Tipo de evento: ${ETIQUETA_TIPO[tipo]}`}
                />
                <ThemedText variant="caption" tone="secondary">
                  El tipo no se puede modificar una vez creado el evento.
                </ThemedText>
              </Campo>
            ) : null}

            <TextField
              label="Ubicación"
              value={lugar}
              onChangeText={setLugar}
              maxLength={120}
              editable={!pendiente}
              placeholder="Ej. Aula 16"
              hint="Opcional · aula, sala o lugar del campus"
              error={tocado ? errores.lugar ?? undefined : undefined}
            />

            <TextField
              label="Descripción"
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
              maxLength={2000}
              textAlignVertical="top"
              editable={!pendiente}
              placeholder="Detalles del evento (opcional)"
              style={estilos.textarea}
              error={tocado ? errores.descripcion ?? undefined : undefined}
            />
          </Card>

          <Card padding="md" style={estilos.tarjeta}>
            <View style={estilos.cabeceraTarjeta}>
              <ThemedText variant="subtitle" weight="semibold">
                Fecha y horario
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                Cuándo ocurre el evento
              </ThemedText>
            </View>

            <SelectorFecha
              etiqueta="Fecha"
              fecha={inicio}
              disabled={pendiente}
              onChange={(d) => {
                const sincronizado = sincronizarCambioFecha(d, fin, conFin, diaCompleto);
                setInicio(sincronizado.inicio);
                setFin(sincronizado.fin);
              }}
            />

            <View style={estilos.bloqueTodoDia}>
              <View style={estilos.todoDiaTextos}>
                <ThemedText variant="bodySm" weight="medium" tone="primary">
                  Todo el día
                </ThemedText>
                <ThemedText variant="caption" tone="secondary">
                  El evento abarca la jornada completa
                </ThemedText>
              </View>
              <Switch
                accessibilityLabel="Todo el día"
                value={diaCompleto}
                onValueChange={aplicarDiaCompleto}
                disabled={pendiente}
                trackColor={{ true: colors.brand.primary as string, false: colors.border.subtle }}
              />
            </View>

            {!diaCompleto ? (
              <View style={estilos.bloqueHoras}>
                <View style={estilos.filaHoras}>
                  <SelectorHora
                    etiqueta="Empieza"
                    valor={inicio}
                    disabled={pendiente}
                    idPrueba="hora-inicio"
                    onChange={(d) => {
                      const sincronizado = sincronizarCambioHoraInicio(d, fin, conFin);
                      setInicio(sincronizado.inicio);
                      setFin(sincronizado.fin);
                    }}
                  />
                  {conFin ? (
                    <SelectorHora
                      etiqueta="Termina"
                      valor={fin ?? finPredeterminado(inicio)}
                      disabled={pendiente}
                      idPrueba="hora-fin"
                      onChange={(d) => setFin(d)}
                    />
                  ) : null}
                </View>
                <Pressable
                  accessibilityRole="button"
                  disabled={pendiente}
                  onPress={() => {
                    setConFin((prev) => {
                      const siguiente = !prev;
                      if (siguiente && (fin === null || fin.getTime() <= inicio.getTime())) {
                        setFin(finPredeterminado(inicio));
                      }
                      return siguiente;
                    });
                  }}>
                  <ThemedText variant="caption" weight="semibold" style={estilos.accionTextual}>
                    {conFin ? 'Quitar hora de fin' : 'Añadir hora de fin'}
                  </ThemedText>
                </Pressable>
              </View>
            ) : null}

            {errores.rango ? (
              <ThemedText variant="caption" style={estilos.errorRango}>
                {errores.rango}
              </ThemedText>
            ) : null}

            <View style={estilos.notaRecordatorio}>
              <BellIcon size={16} color={colors.text.secondary} weight="regular" />
              <ThemedText variant="caption" tone="secondary" style={estilos.notaRecordatorioTexto}>
                {notaRecordatorioEstandar(diaCompleto)}
              </ThemedText>
            </View>
          </Card>

          {tipo === 'OFICIAL' ? (
            <Card padding="md" style={estilos.tarjeta}>
              <View style={estilos.cabeceraTarjeta}>
                <ThemedText variant="subtitle" weight="semibold">
                  Audiencia
                </ThemedText>
                <ThemedText variant="caption" tone="secondary">
                  Quién verá este evento en el calendario
                </ThemedText>
              </View>

              {usuario?.rol === 'COMUNICADOR' ? (
                <View style={estilos.avisoFila}>
                  <View style={estilos.avisoIcono}>
                    <LockSimpleIcon size={20} color={colors.brand.primary} weight="duotone" />
                  </View>
                  <View style={estilos.avisoTextos}>
                    <ThemedText variant="bodySm" weight="semibold">
                      Solo tu decanato
                    </ThemedText>
                    <ThemedText variant="caption" tone="secondary">
                      {decanatoUsuarioNombre
                        ? `Se publicará en ${decanatoUsuarioNombre}.`
                        : 'Se publicará únicamente en tu decanato.'}
                    </ThemedText>
                  </View>
                </View>
              ) : usuario?.rol === 'ADMIN' ? (
                <SelectorAudiencia
                  seleccionEfectiva={seleccionEfectiva()}
                  decanatos={decanatos.data ?? []}
                  onChange={setSeleccion}
                  disabled={pendiente}
                  descripcion="Elige quién podrá ver este evento."
                />
              ) : null}

              {usuario?.rol === 'COMUNICADOR' && !usuario.decanato_id ? (
                <ThemedText variant="caption" style={estilos.errorTexto}>
                  Tu cuenta aún no tiene un decanato asignado. Contacta a un administrador para
                  poder publicar eventos oficiales.
                </ThemedText>
              ) : null}
            </Card>
          ) : null}

          {errorServidor ? (
            <ThemedText variant="caption" style={estilos.errorTexto}>
              {errorServidor}
            </ThemedText>
          ) : null}

          <ThemedButton
            title="Guardar evento"
            onPress={guardar}
            loading={pendiente}
            disabled={pendiente}
            variant="primary"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/** "Jueves, 15 de octubre" (sin año, estilo mock) con mayúscula inicial. */
function tituloFecha(fecha: Date): string {
  const texto = fecha.toLocaleDateString('es-VE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function Campo({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <View style={estilos.campo}>
      <ThemedText variant="bodySm" weight="medium" tone="primary">
        {label}
      </ThemedText>
      {children}
      {error ? (
        <ThemedText variant="caption" style={estilos.errorTexto}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  flex: { flex: 1 },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  tituloFecha: {
    flex: 1,
    textAlign: 'center',
  },
  espacioSimetrico: {
    width: 40,
  },
  tarjeta: {
    gap: spacing.md,
  },
  cabeceraTarjeta: {
    gap: 2,
  },
  campo: {
    gap: spacing.xs,
  },
  bloqueTodoDia: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.input,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  todoDiaTextos: {
    flex: 1,
    gap: 2,
  },
  bloqueHoras: {
    gap: spacing.sm,
  },
  filaHoras: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  textarea: {
    minHeight: 110,
  },
  accionTextual: {
    color: colors.brand.primary,
    textDecorationLine: 'underline',
  },
  avisoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.input,
    backgroundColor: colors.brand.surfaceBlue,
  },
  avisoIcono: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bg.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avisoTextos: {
    flex: 1,
    gap: 2,
  },
  errorTexto: {
    color: colors.status.danger,
  },
  errorRango: {
    color: colors.status.danger,
  },
  notaRecordatorio: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  notaRecordatorioTexto: {
    flex: 1,
  },
});
