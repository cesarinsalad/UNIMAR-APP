import { Fragment, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import {
  ArrowCounterClockwiseIcon,
  PlusIcon,
  TrashIcon,
} from 'phosphor-react-native';

import {
  PALETA_ESTADO_PUBLICACION,
  colors,
  fontFamily,
  radius,
  sinAnilloNativo,
  spacing,
  touchTarget,
  typography,
} from '@/shared/ui';
import {
  Card,
  PressableScale,
  SectionHeader,
  ThemedButton,
  ThemedText,
} from '@/shared/ui';
import {
  MAX_EVALUACIONES,
  NOTA_APROBATORIA_CALCULADORA,
  PONDERACION_MAX_TOTAL,
  calcularNotas,
  formatearNotaDecimal,
  formatearPorcentaje,
} from '../calculadora';
import { useCalculadoraStore } from '../store/calculadora.store';

export interface SeccionCalculadoraProps {
  paddingBottom: number;
}

/**
 * Sección "Calculadora" de la tab Clases: herramienta pura de cálculo
 * con el resumen como primer bloque desplazable y tabla compacta en
 * formato libro de registro (Evaluación · Nota · %). El resumen no es
 * una banda fija: así el teclado no deja los campos detrás del IME.
 */
export function SeccionCalculadora({ paddingBottom }: SeccionCalculadoraProps) {
  const evaluaciones = useCalculadoraStore((s) => s.evaluaciones);
  const avisoLimite = useCalculadoraStore((s) => s.avisoLimite);
  const actualizarNota = useCalculadoraStore((s) => s.actualizarNota);
  const actualizarPonderacion = useCalculadoraStore((s) => s.actualizarPonderacion);
  const agregarEvaluacion = useCalculadoraStore((s) => s.agregarEvaluacion);
  const eliminarEvaluacion = useCalculadoraStore((s) => s.eliminarEvaluacion);
  const limpiar = useCalculadoraStore((s) => s.limpiar);

  const resultado = useMemo(() => calcularNotas(evaluaciones), [evaluaciones]);

  const colorCifra =
    resultado.puntosAcumulados === null
      ? colors.text.secondary
      : resultado.puntosAcumulados >= NOTA_APROBATORIA_CALCULADORA
        ? colors.brand.primary
        : resultado.esFinal
          ? colors.status.danger
          : colors.text.primary;

  const pctAsignada = Math.min(100, Math.max(0, resultado.ponderacionAsignada));
  const pctEvaluada = Math.min(100, Math.max(0, resultado.ponderacionEvaluada));
  const mostrarAgregar =
    resultado.ponderacionAsignada < PONDERACION_MAX_TOTAL &&
    evaluaciones.length < MAX_EVALUACIONES;
  const mostrarBorrar = evaluaciones.length > 1;

  const textoEvaluado =
    resultado.ponderacionEvaluada > 0 &&
    resultado.ponderacionEvaluada < PONDERACION_MAX_TOTAL &&
    resultado.promedioEvaluado !== null
      ? `${formatearPorcentaje(resultado.ponderacionEvaluada)} evaluado · Prom. ${formatearNotaDecimal(resultado.promedioEvaluado)}`
      : resultado.esFinal
        ? '100% evaluado'
        : '0% evaluado';

  const textoDisponible =
    resultado.ponderacionDisponible > 0
      ? `${formatearPorcentaje(resultado.ponderacionDisponible)} libre`
      : '100% asignado';

  const esWeb = Platform.OS === 'web';
  const contenidoScrollStyle = [estilos.scroll, { paddingTop: spacing.sm, paddingBottom }];

  const contenido = (
    <>
      {/* Resumen como primer bloque del scroll: al abrir el teclado se
          desplaza y no deja los campos de nota y % detrás del IME. */}
      <View testID="calculadora-resumen">
        <Card paddingH="lg" paddingV="md" style={estilos.tarjetaResultado}>
          <View style={estilos.filaPrincipal}>
            <View style={estilos.bloqueNota}>
              <View style={estilos.filaCifra}>
                <ThemedText variant="headline" weight="bold" style={{ color: colorCifra }}>
                  {resultado.puntosAcumulados === null
                    ? '0'
                    : formatearNotaDecimal(resultado.puntosAcumulados)}
                </ThemedText>
                <ThemedText variant="bodySm" tone="secondary">
                  / 20
                </ThemedText>
              </View>
              <ThemedText variant="caption" tone="secondary">
                {resultado.esFinal
                  ? 'Nota final'
                  : resultado.puntosAcumulados !== null
                    ? 'Acumulado'
                    : 'Sin notas'}
              </ThemedText>
            </View>

            <View style={estilos.bloqueMeta}>
              {resultado.estado === 'aprobada' || resultado.proyeccion?.tipo === 'asegurada' ? (
                <View style={estilos.pillAprobada}>
                  <ThemedText variant="caption" weight="semibold" style={estilos.textoAccion}>
                    Aprobada
                  </ThemedText>
                </View>
              ) : resultado.estado === 'reprobada' ? (
                <View style={estilos.pillReprobada}>
                  <ThemedText variant="caption" weight="semibold" style={estilos.textoPeligro}>
                    Reprobada
                  </ThemedText>
                </View>
              ) : resultado.proyeccion?.tipo === 'alcanzable' ? (
                <>
                  <ThemedText
                    variant="caption"
                    weight="semibold"
                    style={[estilos.textoAccion, estilos.textoDerecha]}>
                    Necesitas {formatearNotaDecimal(resultado.proyeccion.notaNecesaria)}
                  </ThemedText>
                  <ThemedText variant="caption" tone="secondary" style={estilos.textoDerecha}>
                    en {formatearPorcentaje(resultado.proyeccion.ponderacionRestante)} restante
                  </ThemedText>
                </>
              ) : resultado.proyeccion?.tipo === 'inalcanzable' ? (
                <>
                  <ThemedText
                    variant="caption"
                    weight="semibold"
                    style={[estilos.textoPeligro, estilos.textoDerecha]}>
                    No alcanza (≥ 9,5)
                  </ThemedText>
                  <ThemedText variant="caption" tone="secondary" style={estilos.textoDerecha}>
                    requiere {formatearNotaDecimal(resultado.proyeccion.notaNecesaria)}
                  </ThemedText>
                </>
              ) : (
                <ThemedText variant="caption" tone="secondary" style={estilos.textoDerecha}>
                  Escala 01–20
                </ThemedText>
              )}
            </View>
          </View>

          <View style={estilos.bloqueProgreso}>
            <View style={estilos.trackProgreso}>
              <View style={[estilos.tramoAsignado, { width: `${pctAsignada}%` }]} />
              <View style={[estilos.tramoEvaluado, { width: `${pctEvaluada}%` }]} />
            </View>
            <View style={estilos.filaProgresoTexto}>
              <ThemedText
                variant="caption"
                tone="secondary"
                numberOfLines={1}
                style={estilos.captionIzq}>
                {textoEvaluado}
              </ThemedText>
              <ThemedText variant="caption" weight="medium" tone="secondary" numberOfLines={1}>
                {textoDisponible}
              </ThemedText>
            </View>
          </View>
        </Card>
      </View>

      {/* Evaluaciones en formato acta compacta */}
      <SectionHeader
        title="Evaluaciones"
        action={
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Limpiar calculadora"
            hitSlop={10}
            onPress={limpiar}>
            <View style={estilos.botonLimpiar}>
              <ArrowCounterClockwiseIcon size={14} color={colors.brand.primary} weight="bold" />
              <ThemedText variant="bodySm" weight="semibold" style={estilos.textoAccion}>
                Limpiar
              </ThemedText>
            </View>
          </PressableScale>
        }
      />

      <Card paddingH="lg" paddingV="md" style={estilos.tarjetaEvaluaciones}>
        <View style={estilos.encabezadoTabla}>
          <ThemedText
            variant="caption"
            weight="semibold"
            tone="secondary"
            style={[estilos.eyebrow, estilos.colNombre]}>
            EVALUACIÓN
          </ThemedText>
          <ThemedText
            variant="caption"
            weight="semibold"
            tone="secondary"
            style={[estilos.eyebrow, estilos.colNota]}>
            NOTA
          </ThemedText>
          <ThemedText
            variant="caption"
            weight="semibold"
            tone="secondary"
            style={[estilos.eyebrow, estilos.colPond]}>
            %
          </ThemedText>
          {mostrarBorrar ? <View style={estilos.espacioBorrar} /> : null}
        </View>

        <View style={estilos.divisor} />

        {evaluaciones.map((ev, indice) => {
          const filaCalc = resultado.filas[indice];
          const nombreEvaluacion = `Evaluación ${indice + 1}`;
          const tieneAporte = filaCalc?.aporte !== null && filaCalc?.aporte !== undefined;
          const mensajeError =
            avisoLimite?.filaId === ev.id
              ? avisoLimite.mensaje
              : [filaCalc?.errorNota, filaCalc?.errorPonderacion].filter(Boolean).join(' · ');

          return (
            <Fragment key={ev.id}>
              {indice > 0 ? <View style={estilos.divisor} /> : null}
              <View style={estilos.filaContenedor}>
                <View style={estilos.filaCompacta}>
                  <View style={estilos.colNombre}>
                    <ThemedText variant="bodySm" weight="medium" numberOfLines={1}>
                      {nombreEvaluacion}
                    </ThemedText>
                    <ThemedText
                      variant="caption"
                      weight={tieneAporte ? 'semibold' : 'regular'}
                      tone={tieneAporte ? 'primary' : 'secondary'}
                      style={tieneAporte ? estilos.textoAccion : undefined}>
                      {tieneAporte && filaCalc?.aporte !== null && filaCalc?.aporte !== undefined
                        ? `+${formatearNotaDecimal(filaCalc.aporte)} pts`
                        : 'Sin nota'}
                    </ThemedText>
                  </View>

                  <CampoNumericoCompacto
                    width={ANCHO_COL_NOTA}
                    value={ev.nota}
                    onChangeText={(texto) => actualizarNota(ev.id, texto)}
                    placeholder="01–20"
                    maxLength={5}
                    conError={Boolean(filaCalc?.errorNota)}
                    accessibilityLabel={`Nota de ${nombreEvaluacion}`}
                  />

                  <CampoNumericoCompacto
                    width={ANCHO_COL_POND}
                    value={ev.ponderacion}
                    onChangeText={(texto) => actualizarPonderacion(ev.id, texto)}
                    placeholder="0"
                    maxLength={5}
                    conError={Boolean(filaCalc?.errorPonderacion)}
                    accessibilityLabel={`Ponderación de ${nombreEvaluacion}`}
                  />

                  {mostrarBorrar ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Eliminar ${nombreEvaluacion}`}
                      hitSlop={6}
                      onPress={() => eliminarEvaluacion(ev.id)}
                      style={({ pressed }) => [
                        estilos.botonEliminar,
                        pressed && { opacity: 0.7 },
                      ]}>
                      <TrashIcon size={18} color={colors.text.secondary} />
                    </Pressable>
                  ) : null}
                </View>

                {mensajeError ? (
                  <ThemedText variant="caption" style={estilos.textoPeligro}>
                    {mensajeError}
                  </ThemedText>
                ) : null}
              </View>
            </Fragment>
          );
        })}

        {mostrarAgregar ? (
          <View style={estilos.accionesLista}>
            <ThemedButton
              title="Agregar evaluación"
              variant="tonal"
              size="md"
              icon={<PlusIcon size={18} color={colors.brand.primary} weight="bold" />}
              onPress={agregarEvaluacion}
            />
          </View>
        ) : null}
      </Card>
    </>
  );

  return (
    <View style={estilos.flex}>
      {esWeb ? (
        <ScrollView
          testID="calculadora-scroll-web"
          style={estilos.flex}
          contentContainerStyle={contenidoScrollStyle}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {contenido}
        </ScrollView>
      ) : (
        <KeyboardAwareScrollView
          testID="calculadora-scroll-nativo"
          style={estilos.flex}
          contentContainerStyle={contenidoScrollStyle}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          bottomOffset={spacing.xl}
          extraKeyboardSpace={0}>
          {contenido}
        </KeyboardAwareScrollView>
      )}
    </View>
  );
}

function CampoNumericoCompacto({
  width,
  value,
  onChangeText,
  placeholder,
  maxLength,
  conError,
  accessibilityLabel,
}: {
  width: number;
  value: string;
  onChangeText: (texto: string) => void;
  placeholder: string;
  maxLength: number;
  conError: boolean;
  accessibilityLabel: string;
}) {
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View
      style={[
        estilos.campoNumWrap,
        { width },
        conError && estilos.campoNumError,
        enfocado && estilos.campoNumFocus,
      ]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.text.placeholder}
        keyboardType="decimal-pad"
        maxLength={maxLength}
        accessibilityLabel={accessibilityLabel}
        onFocus={() => setEnfocado(true)}
        onBlur={() => setEnfocado(false)}
        style={[estilos.campoNumInput, sinAnilloNativo]}
      />
    </View>
  );
}

const ANCHO_COL_NOTA = 68;
const ANCHO_COL_POND = 60;
const ANCHO_COL_BORRAR = 36;

const estilos = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  tarjetaResultado: {
    gap: spacing.sm,
  },
  filaPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  bloqueNota: {
    gap: 2,
  },
  filaCifra: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  bloqueMeta: {
    alignItems: 'flex-end',
    flexShrink: 1,
  },
  textoDerecha: {
    textAlign: 'right',
  },
  pillAprobada: {
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pillReprobada: {
    backgroundColor: PALETA_ESTADO_PUBLICACION.DEVUELTO.bgLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  eyebrow: {
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  bloqueProgreso: {
    gap: spacing.xs,
  },
  trackProgreso: {
    position: 'relative',
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.sunken,
    overflow: 'hidden',
  },
  tramoAsignado: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: radius.pill,
    backgroundColor: `${colors.brand.primary}38`,
  },
  tramoEvaluado: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.primary,
  },
  filaProgresoTexto: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  captionIzq: {
    flexShrink: 1,
  },
  textoPeligro: {
    color: colors.status.danger,
  },
  botonLimpiar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  textoAccion: {
    color: colors.brand.primary,
  },
  tarjetaEvaluaciones: {
    gap: spacing.sm,
  },
  encabezadoTabla: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  colNombre: {
    flex: 1,
    minWidth: 0,
  },
  colNota: {
    width: ANCHO_COL_NOTA,
    textAlign: 'center',
  },
  colPond: {
    width: ANCHO_COL_POND,
    textAlign: 'center',
  },
  espacioBorrar: {
    width: ANCHO_COL_BORRAR,
  },
  divisor: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
  },
  filaContenedor: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  filaCompacta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  campoNumWrap: {
    backgroundColor: colors.bg.surface,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    minHeight: touchTarget.min,
    justifyContent: 'center',
  },
  campoNumFocus: {
    borderColor: colors.brand.primary,
  },
  campoNumError: {
    borderColor: colors.status.danger,
  },
  campoNumInput: {
    color: colors.text.primary,
    fontFamily: fontFamily.medium,
    fontSize: typography.size.bodySm,
    textAlign: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
    minHeight: touchTarget.min,
  },
  botonEliminar: {
    width: ANCHO_COL_BORRAR,
    minHeight: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accionesLista: {
    paddingTop: spacing.xs,
  },
});
