import { ClockIcon, EnvelopeSimpleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { abrirEnlace } from '@/shared/lib/enlaces';
import {
  Card,
  FilaContacto,
  SeparadorFino,
  TextoError,
  ThemedText,
  colors,
  radius,
  spacing,
} from '@/shared/ui';
import { contactosDe, iniciales } from '../helpers';
import type { Decanato } from '../types';

const ERROR_CONTACTO =
  'No se pudo abrir el contacto. Revisa que tengas una app de correo o teléfono configurada.';

/**
 * Ficha de un decanato: carreras, autoridades con su correo y contacto
 * general (correo, teléfono y horario). Sin fotografías: iniciales.
 */
export function FichaDecanato({ decanato }: { decanato: Decanato }) {
  const [errorAutoridad, setErrorAutoridad] = useState<string | null>(null);
  const [errorContacto, setErrorContacto] = useState<string | null>(null);

  async function abrirAutoridad(correo: string) {
    setErrorAutoridad(null);
    const abierto = await abrirEnlace(`mailto:${correo}`);
    if (!abierto) setErrorAutoridad(ERROR_CONTACTO);
  }

  async function abrirContacto(destino: string) {
    setErrorContacto(null);
    const abierto = await abrirEnlace(destino);
    if (!abierto) setErrorContacto(ERROR_CONTACTO);
  }

  return (
    <View style={estilos.contenedor}>
      {decanato.carreras.length > 0 ? (
        <View style={estilos.bloque}>
          <ThemedText variant="subtitle" weight="semibold">
            Carreras
          </ThemedText>
          <View style={estilos.lista}>
            {decanato.carreras.map((carrera) => (
              <View key={carrera} style={estilos.item}>
                <View style={estilos.punto} />
                <ThemedText
                  variant="bodySm"
                  tone="secondaryStrong"
                  style={estilos.textoFlex}>
                  {carrera}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={estilos.bloque}>
        <ThemedText variant="subtitle" weight="semibold">
          Autoridades
        </ThemedText>
        <Card padding="zero" paddingV="xs">
          {decanato.autoridades.map((autoridad, indice) => (
            <View key={autoridad.correo}>
              {indice > 0 ? <SeparadorFino /> : null}
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Enviar correo a ${autoridad.nombre}: ${autoridad.correo}`}
                accessibilityHint="Abre tu aplicación de correo"
                android_ripple={{ color: colors.brand.surfaceBlue }}
                onPress={() => {
                  void abrirAutoridad(autoridad.correo);
                }}
                style={({ pressed }) => [
                  estilos.autoridad,
                  pressed && estilos.presionada,
                ]}>
                <View style={estilos.avatar}>
                  <ThemedText
                    variant="bodySm"
                    weight="semibold"
                    style={estilos.avatarTexto}>
                    {iniciales(autoridad.nombre)}
                  </ThemedText>
                </View>
                <View style={estilos.textoFlex}>
                  <ThemedText variant="caption" tone="secondary">
                    {autoridad.cargo}
                  </ThemedText>
                  <ThemedText variant="body" weight="medium">
                    {autoridad.nombre}
                  </ThemedText>
                  <ThemedText variant="caption" style={estilos.enlace}>
                    {autoridad.correo}
                  </ThemedText>
                </View>
                <EnvelopeSimpleIcon
                  size={18}
                  color={colors.text.secondary}
                  weight="duotone"
                />
              </Pressable>
            </View>
          ))}
        </Card>
        {errorAutoridad ? <TextoError>{errorAutoridad}</TextoError> : null}
      </View>

      <View style={estilos.bloque}>
        <ThemedText variant="subtitle" weight="semibold">
          Contacto
        </ThemedText>
        <Card padding="zero" paddingV="xs">
          {contactosDe(decanato).map((contacto, indice) => (
            <View key={contacto.destino}>
              {indice > 0 ? <SeparadorFino /> : null}
              <FilaContacto
                contacto={contacto}
                onPress={() => {
                  void abrirContacto(contacto.destino);
                }}
              />
            </View>
          ))}
        </Card>
        {decanato.telefono.includes('ext.') ? (
          <ThemedText variant="caption" tone="secondaryStrong">
            Al llamar, marca la extensión indicada.
          </ThemedText>
        ) : null}
        {errorContacto ? <TextoError>{errorContacto}</TextoError> : null}
      </View>

      <View style={estilos.horarioBloque}>
        <View style={estilos.horarioTile}>
          <ClockIcon size={20} color={colors.brand.primary} weight="duotone" />
        </View>
        <View style={estilos.horarioTexto}>
          <ThemedText variant="caption" weight="semibold" tone="secondaryStrong">
            Horario de atención
          </ThemedText>
          <ThemedText variant="bodySm" weight="medium">
            {decanato.horario.dias}
          </ThemedText>
          <View style={estilos.horarioTramos}>
            {decanato.horario.tramos.map((tramo) => (
              <View key={tramo.etiqueta} style={estilos.horarioFila}>
                <ThemedText
                  variant="caption"
                  tone="secondary"
                  style={estilos.horarioEtiqueta}>
                  {tramo.etiqueta}
                </ThemedText>
                <ThemedText
                  variant="bodySm"
                  weight="medium"
                  style={estilos.horarioHora}>
                  {tramo.inicio} – {tramo.fin}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: spacing.xl },
  bloque: { gap: spacing.md },
  lista: { gap: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  punto: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.primary,
    marginTop: spacing.sm,
  },
  textoFlex: { flex: 1, gap: 2 },
  autoridad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  presionada: { backgroundColor: colors.brand.surfaceBlue },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: { color: colors.brand.primary },
  enlace: { color: colors.brand.primary },
  horarioBloque: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  horarioTile: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.bg.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horarioTexto: { flex: 1, gap: 2 },
  horarioTramos: { gap: spacing.xs, marginTop: spacing.xs },
  horarioFila: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  horarioEtiqueta: { width: 56 },
  horarioHora: { flex: 1, fontVariant: ['tabular-nums'] },
});
