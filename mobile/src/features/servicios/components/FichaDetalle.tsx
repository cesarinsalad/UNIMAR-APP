import { InfoIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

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
import type { BloqueFicha, ServicioFicha } from '../types';
import { FilaEnlace } from './FilaEnlace';

/**
 * Ficha informativa genérica: párrafos, subtítulos, listas, avisos, enlaces
 * y contactos. El contenido viene íntegro del catálogo, sin lógica propia.
 */
export function FichaDetalle({ ficha }: { ficha: ServicioFicha }) {
  const [errorContacto, setErrorContacto] = useState<string | null>(null);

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
      {ficha.bloques.map((bloque, indice) => (
        <Bloque
          key={`${indice}-${bloque.tipo}`}
          bloque={bloque}
          onContacto={abrirContacto}
          errorContacto={errorContacto}
        />
      ))}
    </View>
  );
}

function Bloque({
  bloque,
  onContacto,
  errorContacto,
}: {
  bloque: BloqueFicha;
  onContacto: (destino: string) => void;
  errorContacto: string | null;
}) {
  switch (bloque.tipo) {
    case 'subtitulo':
      return (
        <ThemedText variant="subtitle" weight="semibold">
          {bloque.texto}
        </ThemedText>
      );
    case 'parrafo':
      return (
        <ThemedText variant="bodySm" tone="secondaryStrong">
          {bloque.texto}
        </ThemedText>
      );
    case 'lista':
      return (
        <View style={estilos.lista}>
          {bloque.items.map((item, indice) => (
            <View key={`${indice}-${item.slice(0, 16)}`} style={estilos.item}>
              <View style={estilos.punto} />
              <ThemedText variant="bodySm" tone="secondaryStrong" style={estilos.itemTexto}>
                {item}
              </ThemedText>
            </View>
          ))}
        </View>
      );
    case 'aviso':
      return (
        <View style={estilos.aviso}>
          <InfoIcon
            size={18}
            color={colors.brand.primary}
            weight="duotone"
            style={estilos.iconoAviso}
          />
          <ThemedText variant="caption" tone="secondaryStrong" style={estilos.textoFlex}>
            {bloque.texto}
          </ThemedText>
        </View>
      );
    case 'enlaces':
      return (
        <View style={estilos.grupo}>
          {bloque.titulo ? (
            <ThemedText variant="caption" weight="semibold" tone="secondaryStrong">
              {bloque.titulo}
            </ThemedText>
          ) : null}
          <Card padding="zero" paddingV="xs">
            {bloque.items.map((enlace, indice) => (
              <View key={enlace.url}>
                {indice > 0 ? <SeparadorFino /> : null}
                <FilaEnlace
                  etiqueta={enlace.etiqueta}
                  descripcion={enlace.descripcion}
                  onPress={() => {
                    void abrirEnlace(enlace.url);
                  }}
                />
              </View>
            ))}
          </Card>
        </View>
      );
    case 'contactos':
      return (
        <View style={estilos.grupo}>
          <Card padding="zero" paddingV="xs">
            {bloque.items.map((contacto, indice) => (
              <View key={contacto.destino}>
                {indice > 0 ? <SeparadorFino /> : null}
                <FilaContacto
                  contacto={contacto}
                  onPress={() => {
                    onContacto(contacto.destino);
                  }}
                />
              </View>
            ))}
          </Card>
          {errorContacto ? <TextoError>{errorContacto}</TextoError> : null}
        </View>
      );
  }
}

const estilos = StyleSheet.create({
  contenedor: { gap: spacing.lg },
  textoFlex: { flex: 1 },
  lista: { gap: spacing.sm },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  punto: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.primary,
    marginTop: spacing.sm,
  },
  itemTexto: { flex: 1 },
  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  iconoAviso: { marginTop: 1 },
  grupo: { gap: spacing.sm },
});
