import { InfoIcon, UserCircleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { abrirEnlace } from '@/shared/lib/enlaces';
import { Card, FilaContacto, SelectorSegmentado, TextoError, ThemedText, colors, radius, spacing } from '@/shared/ui';
import { ETIQUETA_MODALIDAD, modalidadInicial, pasosDeVariante } from '../helpers';
import type { ModalidadTramite, ServicioTramite } from '../types';

/**
 * Detalle de un trámite: a quién aplica, selector de modalidad cuando la web
 * separa los pasos (presencial/en línea), pasos numerados, nota y contactos.
 */
export function FichaTramite({ tramite }: { tramite: ServicioTramite }) {
  const [modalidad, setModalidad] = useState<ModalidadTramite | null>(() =>
    modalidadInicial(tramite),
  );
  const [errorContacto, setErrorContacto] = useState<string | null>(null);
  const { pasos, nota } = pasosDeVariante(tramite, modalidad);
  const variantes = tramite.variantes ?? [];
  const contactos = tramite.contactos ?? [];
  const modalidadActiva = modalidad ?? variantes[0]?.modalidad ?? null;

  async function abrirContacto(destino: string) {
    setErrorContacto(null);
    const abierto = await abrirEnlace(destino);
    if (!abierto) {
      setErrorContacto(
        'No se pudo abrir el contacto. Revisa que tengas una app de correo o teléfono configurada.',
      );
    }
  }

  return (
    <View style={estilos.contenedor}>
      {tramite.dirigidoA ? (
        <View style={estilos.dirigidoA}>
          <UserCircleIcon size={20} color={colors.brand.primary} weight="duotone" />
          <View style={estilos.textoFlex}>
            <ThemedText variant="caption" weight="semibold">
              Dirigido a
            </ThemedText>
            <ThemedText variant="caption" tone="secondaryStrong">
              {tramite.dirigidoA}
            </ThemedText>
          </View>
        </View>
      ) : null}

      {variantes.length > 1 && modalidadActiva ? (
        <SelectorSegmentado
          opciones={variantes.map((variante) => ({
            clave: variante.modalidad,
            etiqueta: ETIQUETA_MODALIDAD[variante.modalidad],
          }))}
          valor={modalidadActiva}
          onChange={(clave) => setModalidad(clave)}
          accessibilityLabel="Modalidad del trámite"
        />
      ) : null}

      <View
        style={estilos.bloque}
        role={variantes.length > 1 ? 'tabpanel' : undefined}>
        <ThemedText variant="subtitle" weight="semibold">
          Pasos
        </ThemedText>
        <View style={estilos.pasos}>
          {pasos.map((paso, indice) => (
            <View key={`${indice}-${paso.slice(0, 16)}`} style={estilos.paso}>
              <View style={estilos.numero}>
                <ThemedText
                  variant="caption"
                  weight="semibold"
                  style={estilos.numeroTexto}>
                  {indice + 1}
                </ThemedText>
              </View>
              <ThemedText variant="bodySm" tone="secondaryStrong" style={estilos.textoPaso}>
                {paso}
              </ThemedText>
            </View>
          ))}
        </View>
      </View>

      {nota ? (
        <View style={estilos.nota}>
          <InfoIcon
            size={18}
            color={colors.brand.primary}
            weight="duotone"
            style={estilos.iconoNota}
          />
          <ThemedText variant="caption" tone="secondaryStrong" style={estilos.textoFlex}>
            {nota}
          </ThemedText>
        </View>
      ) : null}

      {contactos.length > 0 ? (
        <View style={estilos.bloque}>
          <ThemedText variant="subtitle" weight="semibold">
            Contacto
          </ThemedText>
          <Card padding="zero" paddingV="xs">
            {contactos.map((contacto) => (
              <FilaContacto
                key={contacto.destino}
                contacto={contacto}
                onPress={() => {
                  void abrirContacto(contacto.destino);
                }}
              />
            ))}
          </Card>
          {errorContacto ? <TextoError>{errorContacto}</TextoError> : null}
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { gap: spacing.xl },
  dirigidoA: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  textoFlex: { flex: 1, gap: 2 },
  bloque: { gap: spacing.md },
  pasos: { gap: spacing.md },
  paso: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  numero: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroTexto: { color: colors.brand.primary },
  textoPaso: { flex: 1, paddingTop: spacing.xs },
  nota: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  iconoNota: { marginTop: 1 },
});
