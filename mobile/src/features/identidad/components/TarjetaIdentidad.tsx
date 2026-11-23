import { Fragment } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GraduationCapIcon, IdentificationBadgeIcon } from 'phosphor-react-native';

import IsotipoUnimar from '../../../../assets/images/unimar/isotipo-blanco.png';

import { colors, elevation, radius, spacing } from '@/shared/ui';
import { Skeleton, ThemedText } from '@/shared/ui';
import { aRomano, etiquetaEstatus, formatoCedula, inicialesDe } from '../carnet-helpers';
import { etiquetaRol } from '../etiquetas-rol';
import type { Rol } from '../types';

export interface TarjetaIdentidadProps {
  nombre: string;
  rol?: Rol | null;
  carrera?: string | null;
  /**
   * Adscripción del perfil staff: decanato del COMUNICADOR/PROFESOR/PERSONAL
   * o unidad del ADMIN. Para estudiantes se ignora (manda `carrera`).
   */
  dependencia?: string | null;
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
 * pill del perfil activo y franja inferior con datos reales).
 *
 * La pill firma el perfil activo: rol para staff ("Comunicador", "Dirección")
 * y estatus académico para estudiantes ("Estudiante Regular"). Carrera,
 * trimestre y promedio solo se pintan si el rol activo es ESTUDIANTE; bajo
 * el nombre, el staff muestra su adscripción (decanato o unidad).
 */
export function TarjetaIdentidad({
  nombre,
  rol,
  carrera,
  dependencia,
  cedula,
  semestre,
  promedio,
  estatus,
  correo,
  cargando = false,
  error = false,
}: TarjetaIdentidadProps) {
  // Lo académico pertenece al rol ESTUDIANTE, no a la existencia de `estatus`:
  // el BFF entrega un perfil académico a cualquier usuario autenticado y el
  // mock responde ACTIVO, así que un comunicador o un admin verían un carnet
  // de estudiante si se confiara en el dato.
  const esEstudiante = rol === 'ESTUDIANTE';
  const pillTexto = esEstudiante
    ? estatus
      ? etiquetaEstatus(estatus)
      : etiquetaRol(rol)
    : etiquetaRol(rol);
  const esAcademico = esEstudiante;
  /**
   * Línea bajo el nombre: para estudiantes es la carrera; para staff, su
   * adscripción (decanato del comunicador, unidad del admin).
   */
  const lineaSecundaria = esEstudiante ? carrera : dependencia;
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
  if (esEstudiante && semestre !== null && semestre !== undefined) {
    datos.push({
      clave: 'trimestre',
      etiqueta: 'Trimestre',
      valor: aRomano(semestre),
      anchoMayor: false,
    });
  }
  if (esEstudiante && promedio !== null && promedio !== undefined) {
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
            {lineaSecundaria ? (
              <ThemedText
                variant="bodySm"
                tone="onPrimary"
                numberOfLines={2}
                style={estilos.carrera}>
                {lineaSecundaria}
              </ThemedText>
            ) : esEstudiante && cargando ? (
              <Skeleton
                color="rgba(255,255,255,0.35)"
                style={estilos.cargandoLinea}
              />
            ) : esEstudiante && error ? (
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
  cargandoLinea: {
    width: '58%',
    height: 12,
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
