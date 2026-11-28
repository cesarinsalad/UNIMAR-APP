import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { CheckCircleIcon, UserSwitchIcon, XIcon } from 'phosphor-react-native';

import { ApiError } from '@/shared/api/axios';
import { rutaInicioAutenticado } from '@/shared/lib/accesoWeb';
import { TextoError, ThemedText, colors, radius, spacing } from '@/shared/ui';
import { HojaInferior } from '@/shared/ui/HojaInferior';
import { etiquetaRol } from '../etiquetas-rol';
import { useSesionStore } from '../store/sesion.store';
import { esRolWeb, type PerfilUsuario } from '../types';

export interface SelectorPerfilSheetProps {
  abierto: boolean;
  onCerrar: () => void;
  /** En consola web (/gestion) filtra únicamente perfiles habilitados en web. */
  soloWeb?: boolean;
}

function subtituloPerfil(perfil: PerfilUsuario): string {
  const base = perfil.decanatoNombre ?? 'Sin decanato';
  if (perfil.rol !== 'ESTUDIANTE') return base;
  const plan = perfil.pensumCodigo ? `Pensum ${perfil.pensumCodigo}` : null;
  if (perfil.esEgresado) return [base, 'Egresado', plan].filter(Boolean).join(' · ');
  if (perfil.trimestre) return [base, `Trimestre ${perfil.trimestre}`, plan].filter(Boolean).join(' · ');
  return [base, plan].filter(Boolean).join(' · ');
}

/**
 * Hoja inferior para alternar entre los perfiles de un usuario con roles
 * mixtos. Re-mintea el JWT en el backend, limpia caché y redirige a la vista
 * del rol seleccionado.
 */
export function SelectorPerfilSheet({
  abierto,
  onCerrar,
  soloWeb = false,
}: SelectorPerfilSheetProps) {
  const usuario = useSesionStore((s) => s.usuario);
  const perfiles = useSesionStore((s) => s.perfiles);
  const cargarPerfiles = useSesionStore((s) => s.cargarPerfiles);
  const cambiarPerfil = useSesionStore((s) => s.cambiarPerfil);

  const [cargandoId, setCargandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!abierto) return;
    setError(null);
    void cargarPerfiles();
  }, [abierto, cargarPerfiles]);

  const visibles = useMemo(
    () => (soloWeb ? perfiles.filter((p) => esRolWeb(p.rol)) : perfiles),
    [perfiles, soloWeb],
  );

  return (
    <HojaInferior abierto={abierto} onCerrar={onCerrar}>
      {(hoja) => (
        <View style={estilos.contenido}>
          <View style={estilos.cabecera}>
            <View style={estilos.tituloFila}>
              <UserSwitchIcon size={22} color={colors.brand.primary} weight="duotone" />
              <ThemedText variant="subtitle" weight="semibold">
                Cambiar perfil
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar selector de perfil"
              hitSlop={spacing.sm}
              disabled={Boolean(cargandoId)}
              onPress={hoja.cerrar}>
              <XIcon size={20} color={colors.text.secondary} weight="bold" />
            </Pressable>
          </View>

          <ThemedText variant="bodySm" tone="secondary">
            Elige con qué rol deseas usar UNIMAR Campus en este momento.
          </ThemedText>

          <View style={estilos.lista}>
            {visibles.map((perfil) => {
              const activo = usuario?.perfil_id
                ? perfil.id === usuario.perfil_id
                : perfil.rol === usuario?.rol;
              const cargandoEste = cargandoId === perfil.id;
              const deshabilitado = Boolean(cargandoId);

              async function seleccionar() {
                if (deshabilitado) return;
                if (activo) {
                  hoja.cerrar();
                  return;
                }
                setError(null);
                setCargandoId(perfil.id);
                try {
                  await cambiarPerfil(perfil.id);
                  hoja.cerrar();
                  router.replace(
                    rutaInicioAutenticado(perfil.rol, Platform.OS === 'web') as never,
                  );
                } catch (e) {
                  if (e instanceof ApiError) {
                    setError(e.message);
                  } else {
                    setError('No se pudo cambiar de perfil. Intenta de nuevo.');
                  }
                } finally {
                  setCargandoId(null);
                }
              }

              return (
                <Pressable
                  key={perfil.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Cambiar a perfil ${etiquetaRol(perfil.rol)}`}
                  accessibilityState={{ selected: activo, disabled: deshabilitado }}
                  disabled={deshabilitado}
                  onPress={() => {
                    void seleccionar();
                  }}
                  style={[
                    estilos.opcion,
                    activo && estilos.opcionActiva,
                    deshabilitado && !cargandoEste && estilos.opcionDeshabilitada,
                  ]}>
                  <View style={estilos.opcionTextos}>
                    <View style={estilos.opcionTituloFila}>
                      <ThemedText
                        variant="body"
                        weight="semibold"
                        style={activo ? estilos.tituloActivo : undefined}>
                        {etiquetaRol(perfil.rol)}
                      </ThemedText>
                      {perfil.esPrincipal ? (
                        <View style={estilos.pillPrincipal}>
                          <ThemedText
                            variant="caption"
                            weight="semibold"
                            style={estilos.pillPrincipalTexto}>
                            Principal
                          </ThemedText>
                        </View>
                      ) : null}
                    </View>
                    <ThemedText variant="caption" tone="secondary">
                      {subtituloPerfil(perfil)}
                    </ThemedText>
                  </View>

                  {cargandoEste ? (
                    <ActivityIndicator size="small" color={colors.brand.primary} />
                  ) : activo ? (
                    <CheckCircleIcon size={22} color={colors.brand.primary} weight="fill" />
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          {error ? <TextoError>{error}</TextoError> : null}
        </View>
      )}
    </HojaInferior>
  );
}

const estilos = StyleSheet.create({
  contenido: {
    gap: spacing.md,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  tituloFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  lista: {
    gap: spacing.sm,
  },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.bg.surface,
  },
  opcionActiva: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.surfaceBlue,
  },
  opcionDeshabilitada: {
    opacity: 0.6,
  },
  opcionTextos: {
    flex: 1,
    gap: 2,
  },
  opcionTituloFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  tituloActivo: {
    color: colors.brand.primary,
  },
  pillPrincipal: {
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  pillPrincipalTexto: {
    color: colors.text.secondary,
  },
});
