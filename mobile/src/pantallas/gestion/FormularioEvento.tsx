import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LockSimpleIcon } from 'phosphor-react-native';

import {
  crearEvento,
  editarEvento,
  type InputEvento,
} from '@/features/calendario/api/eventos.api';
import {
  ajustarDiaCompleto,
  audienciaParaEvento,
  finPredeterminado,
  nuevaFechaSana,
  PRESETS_RECORDATORIO,
  sincronizarCambioFecha,
  sincronizarCambioHoraInicio,
  tieneErroresEvento,
  validarFormularioEvento,
} from '@/features/calendario/hooks/formulario-evento';
import { SelectorFecha } from '@/features/calendario/components/SelectorFecha';
import { SelectorHora } from '@/features/calendario/components/SelectorHora';
import { useMutacionEvento } from '@/features/calendario/hooks/useMutacionEvento';
import { useEventoDetalle } from '@/features/calendario/hooks/useEventoDetalle';
import { tiposConsola } from '@/features/calendario/hooks/tipos-consola';
import type { TipoEvento } from '@/features/calendario/types';
import { SelectorAudiencia } from '@/features/comunicaciones/components/SelectorAudiencia';
import { useDecanatos } from '@/features/identidad/hooks/useDecanatos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { ApiError } from '@/shared/api/axios';
import {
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
  useEsDesktop,
} from '@/shared/ui';

const ETIQUETA_TIPO: Record<TipoEvento, string> = {
  PERSONAL: 'Personal',
  OFICIAL: 'Oficial',
  INSTITUCIONAL: 'Institucional',
  FERIADO: 'Feriado',
};

const PISTA_TIPO: Record<TipoEvento, string> = {
  PERSONAL: '',
  OFICIAL: 'Para una audiencia: toda la universidad o decanatos específicos.',
  INSTITUCIONAL: 'Fecha fija del campus; visible para todos, sin audiencia.',
  FERIADO: 'Día no laborable; visible para todos.',
};

/**
 * Formulario de eventos PROPIO de la consola (crear y editar, inline: la
 * sidebar/nav permanece). Organizado en tarjetas blancas sobre el canvas con
 * ancho acotado y dropdowns del sistema para tipo, alerta y audiencia.
 */
export function FormularioEvento({
  eventoId,
  onCerrar,
}: {
  /** null = creación; string = edición (precarga del detalle). */
  eventoId: string | null;
  onCerrar: () => void;
}) {
  const esEdicion = eventoId !== null;
  const esDesktop = useEsDesktop();
  const usuario = useSesionStore((s) => s.usuario);
  const insets = useSafeAreaInsets();
  const detalle = useEventoDetalle(eventoId ?? '', { activada: esEdicion });
  const decanatos = useDecanatos();

  const tipos = tiposConsola(usuario?.rol);

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [lugar, setLugar] = useState('');
  const [conFin, setConFin] = useState(true);
  const [diaCompleto, setDiaCompleto] = useState(false);
  const [recordatorio, setRecordatorio] = useState<number | null>(null);
  const [seleccion, setSeleccion] = useState<number[] | null>(null);
  const [tocado, setTocado] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  // Default OFICIAL (primero de tiposConsola); en edición se congela (el
  // contrato no permite cambiar el tipo).
  const [tipo, setTipo] = useState<TipoEvento>(() => tipos[0] ?? 'OFICIAL');

  const [inicio, setInicio] = useState<Date>(() => nuevaFechaSana());
  const [fin, setFin] = useState<Date | null>(() => finPredeterminado(nuevaFechaSana()));
  const hidratadoIdRef = useRef<string | null>(null);

  const crear = useMutacionEvento(crearEvento);
  const editar = useMutacionEvento((patch: Omit<Partial<InputEvento>, 'tipo'>) =>
    editarEvento(eventoId!, patch),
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
      setRecordatorio(evento.recordatorioMinutos);
      setSeleccion(evento.decanatoIds);
    }
  }, [esEdicion, detalle.data]);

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

  function seleccionEfectiva(): number[] | null {
    if (tipo !== 'OFICIAL') return null;
    if (usuario?.rol === 'COMUNICADOR') {
      return usuario.decanato_id !== null ? [usuario.decanato_id] : null;
    }
    return seleccion ?? [];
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
      recordatorioMinutos: recordatorio,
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
      onCerrar();
    } catch (e) {
      if (e instanceof ApiError) {
        setErrorServidor(e.message);
      } else {
        setErrorServidor('Error de red. Verifica tu conexión.');
      }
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
        <ThemedText tone="secondary">No se pudo cargar el evento a editar.</ThemedText>
        <ThemedButton title="Volver" variant="secondary" size="sm" onPress={onCerrar} />
      </ThemedView>
    );
  }

  const pendiente = crear.isPending || editar.isPending;
  const decanatoUsuarioNombre =
    (decanatos.data ?? []).find((d) => d.id === usuario?.decanato_id)?.nombre ?? null;
  const puedeElegirTipo = !esEdicion && tipos.length > 1;

  return (
    <ThemedView variant="base" style={estilos.pane}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Chrome de consola: título a la izquierda, acciones a la derecha. */}
        <View style={estilos.cabecera}>
          <View style={estilos.cabeceraTitulos}>
            <ThemedText variant="title" weight="semibold" numberOfLines={1}>
              {esEdicion ? 'Editar evento' : 'Nuevo evento'}
            </ThemedText>
            <ThemedText variant="caption" tone="secondary">
              {esEdicion
                ? 'Actualiza los detalles del evento en el calendario.'
                : 'Completa los detalles del evento para publicarlo en el calendario.'}
            </ThemedText>
          </View>
          <View style={estilos.acciones}>
            <ThemedButton
              title="Cancelar"
              variant="ghost"
              size="sm"
              disabled={pendiente}
              onPress={onCerrar}
            />
            <ThemedButton
              title="Guardar evento"
              variant="primary"
              size="sm"
              loading={pendiente}
              disabled={pendiente}
              onPress={guardar}
            />
          </View>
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
            placeholder="Ej. Jornada de inscripción"
            error={tocado ? errores.titulo ?? undefined : undefined}
          />

          <Fila esDesktop={esDesktop}>
            <View style={[estilos.celda, estilos.campo]}>
              <ThemedText variant="bodySm" weight="medium" tone="primary">
                Tipo de evento
              </ThemedText>
              {puedeElegirTipo ? (
                <Select<TipoEvento>
                  valor={tipo}
                  opciones={tipos.map((t) => ({
                    valor: t,
                    etiqueta: ETIQUETA_TIPO[t],
                  }))}
                  onChange={setTipo}
                  titulo="Tipo de evento"
                />
              ) : (
                <SelectTrigger
                  etiqueta={ETIQUETA_TIPO[tipo]}
                  disabled
                  onPress={() => undefined}
                  accessibilityLabel={`Tipo de evento: ${ETIQUETA_TIPO[tipo]}`}
                />
              )}
              <ThemedText variant="caption" tone="secondary">
                {esEdicion
                  ? 'El tipo no se puede modificar una vez creado el evento.'
                  : PISTA_TIPO[tipo]}
              </ThemedText>
            </View>
            <View style={estilos.celda}>
              <TextField
                label="Ubicación"
                value={lugar}
                onChangeText={setLugar}
                maxLength={120}
                editable={!pendiente}
                placeholder="Ej. Auditorio"
                hint="Opcional · aula, sala o lugar del campus"
                error={tocado ? errores.lugar ?? undefined : undefined}
              />
            </View>
          </Fila>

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
              Cuándo ocurre y cuándo avisar
            </ThemedText>
          </View>

          <Fila esDesktop={esDesktop}>
            <View style={estilos.celda}>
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
            </View>
            <View style={[estilos.celda, estilos.campo]}>
              <ThemedText variant="bodySm" weight="medium" tone="primary">
                Alerta
              </ThemedText>
              <Select<number | null>
                valor={recordatorio}
                opciones={PRESETS_RECORDATORIO.map((p) => ({
                  valor: p.minutos,
                  etiqueta: p.minutos === null ? 'Sin alerta' : p.etiqueta,
                }))}
                onChange={setRecordatorio}
                placeholder="Sin alerta"
                titulo="Alerta de recordatorio"
              />
            </View>
          </Fila>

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
            <ThemedText variant="caption" style={estilos.errorTexto}>
              {errores.rango}
            </ThemedText>
          ) : null}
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
                Tu cuenta no tiene decanato; no puedes crear eventos oficiales.
              </ThemedText>
            ) : null}
          </Card>
        ) : null}

        {errorServidor ? (
          <ThemedText variant="caption" style={estilos.errorTexto}>
            {errorServidor}
          </ThemedText>
        ) : null}
      </ScrollView>
    </ThemedView>
  );
}

/** Fila del grid: dos columnas en desktop, apilada en móvil de la consola. */
function Fila({ esDesktop, children }: { esDesktop: boolean; children: React.ReactNode }) {
  return (
    <View style={[estilos.fila, esDesktop ? estilos.filaDesktop : estilos.filaMovil]}>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  pane: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  cabecera: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  cabeceraTitulos: {
    flex: 1,
    minWidth: 220,
    gap: 2,
  },
  acciones: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  tarjeta: {
    gap: spacing.md,
  },
  cabeceraTarjeta: {
    gap: 2,
  },
  fila: {
    gap: spacing.md,
  },
  filaDesktop: {
    flexDirection: 'row',
  },
  filaMovil: {
    flexDirection: 'column',
  },
  celda: {
    flex: 1,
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
});
