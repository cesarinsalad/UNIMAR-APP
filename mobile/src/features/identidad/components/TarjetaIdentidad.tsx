import { Fragment } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GraduationCapIcon, IdentificationBadgeIcon } from 'phosphor-react-native';

import IsotipoUnimar from '../../../../assets/images/unimar/isotipo-blanco.png';

import { colors, elevation, radius, spacing } from '@/shared/ui';
import { ThemedText } from '@/shared/ui';
import { aRomano, etiquetaEstatus, formatoCedula, inicialesDe } from '../carnet-helpers';
import { etiquetaRol } from '../etiquetas-rol';
import type { Rol } from '../types';

export interface TarjetaIdentidadProps {
  nombre: string;
  rol?: Rol | null;
  carrera?: string | null;
  cedula?: string | null;
  semestre?: number | null;
  promedio?: number | null;
  estatus?: string | null;
  correo?: string | null;
  cargando?: boolean;
  error?: boolean;
}

interface DatoIdentidad {
  clave: string;
  etiqueta: string;
  valor: string;
  anchoMayor: boolean;
}

/**
 * Portada de identidad del tab Perfil: comparte el vocabulario institucional
 * de `ProximaClaseCard` (degradado azul UNIMAR, marca de agua del isotipo,
 * pill de estatus/rol y franja inferior con datos académicos reales).
 */
export function TarjetaIdentidad({
  nombre,
  rol,
  carrera,
  cedula,
  semestre,
  promedio,
  estatus,
  correo,
  cargando = false,
  error = false,
}: TarjetaIdentidadProps) {
  const pillTexto = estatus ? etiquetaEstatus(estatus) : etiquetaRol(rol);
  const esAcademico = Boolean(estatus) || rol === 'ESTUDIANTE';
  const iniciales = inicialesDe(nombre);

  const datos: DatoIdentidad[] = [];
  if (cedula) {
    const cedulaFormateada = formatoCedula(cedula);
    if (cedulaFormateada !== '—') {
      datos.push({
        clave: 'cedula',
        etiqueta: 'Cédula',
        valor: cedulaFormateada,
        anchoMayor: true,
      });
    }
  }
  if (semestre !== null && semestre !== undefined) {
    datos.push({
      clave: 'trimestre',
      etiqueta: 'Trimestre',
      valor: aRomano(semestre),
      anchoMayor: false,
    });
  }
  if (promedio !== null && promedio !== undefined) {
    datos.push({
      clave: 'promedio',
      etiqueta: 'Promedio',
      valor: promedio.toFixed(1),
      anchoMayor: false,
    });
  }

  return (
    <View style={estilos.sombraCard}>
      <View style={estilos.interiorCard}>
        <LinearGradient
          colors={['#155DB1', '#0D4D98', '#082F63']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={estilos.marcaAgua}>
          <Image
            source={IsotipoUnimar}
            resizeMode="contain"
            style={estilos.isotipoMarcaAgua}
          />
        </View>

        {pillTexto ? (
          <View style={estilos.filaSuperior}>
            <View style={estilos.pillEstado}>
              {esAcademico ? (
                <GraduationCapIcon size={13} color={colors.brand.primary} weight="bold" />
              ) : (
                <IdentificationBadgeIcon size={13} color={colors.brand.primary} weight="bold" />
              )}
              <ThemedText variant="caption" weight="semibold" style={estilos.textoPill}>
                {pillTexto}
              </ThemedText>
            </View>
          </View>
        ) : null}

        <View style={estilos.filaIdentidad}>
          <View style={estilos.avatar}>
            <ThemedText variant="title" weight="semibold" tone="onPrimary">
              {iniciales}
            </ThemedText>
          </View>

          <View style={estilos.identidad}>
            <ThemedText variant="title" weight="bold" tone="onPrimary" numberOfLines={2}>
              {nombre}
            </ThemedText>
            {carrera ? (
              <ThemedText
                variant="bodySm"
                tone="onPrimary"
                numberOfLines={2}
                style={estilos.carrera}>
                {carrera}
              </ThemedText>
            ) : cargando ? (
              <ActivityIndicator
                size="small"
                color={colors.text.onPrimary}
                style={estilos.cargando}
              />
            ) : error ? (
              <ThemedText variant="caption" tone="onPrimary" style={estilos.avisoError}>
                No se pudo cargar el perfil académico
              </ThemedText>
            ) : null}
          </View>
        </View>

        {datos.length > 0 ? (
          <View style={estilos.pieDatos}>
            {datos.map((item, idx) => (
              <Fragment key={item.clave}>
                {idx > 0 ? <View style={estilos.divisorDato} /> : null}
                <View style={[estilos.datoColumna, item.anchoMayor && estilos.datoColumnaAncha]}>
                  <ThemedText variant="caption" tone="onPrimary" style={estilos.datoEtiqueta}>
                    {item.etiqueta}
                  </ThemedText>
                  <ThemedText
                    variant="bodySm"
                    weight="semibold"
                    tone="onPrimary"
                    numberOfLines={1}>
                    {item.valor}
                  </ThemedText>
                </View>
              </Fragment>
            ))}
          </View>
        ) : correo ? (
          <View style={estilos.pieCorreo}>
            <ThemedText
              variant="caption"
              tone="onPrimary"
              numberOfLines={1}
              style={estilos.textoCorreo}>
              {correo}
            </ThemedText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  sombraCard: {
    borderRadius: radius.card,
    backgroundColor: colors.brand.primary,
    ...elevation.md,
  },
  interiorCard: {
    borderRadius: radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  marcaAgua: {
    position: 'absolute',
    top: -16,
    right: -22,
  },
  isotipoMarcaAgua: {
    width: 148,
    height: 148,
    opacity: 0.09,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillEstado: {
    backgroundColor: colors.bg.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  textoPill: {
    color: colors.brand.primary,
    letterSpacing: 0.2,
  },
  filaIdentidad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.32)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  identidad: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  carrera: {
    opacity: 0.86,
  },
  cargando: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  avisoError: {
    opacity: 0.84,
  },
  pieDatos: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.20)',
    paddingTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing.md,
  },
  divisorDato: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginVertical: 2,
  },
  datoColumna: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  datoColumnaAncha: {
    flex: 1.35,
  },
  datoEtiqueta: {
    opacity: 0.78,
  },
  pieCorreo: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.20)',
    paddingTop: spacing.md,
  },
  textoCorreo: {
    opacity: 0.84,
  },
});
