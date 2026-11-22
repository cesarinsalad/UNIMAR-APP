import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeftIcon, CheckIcon, InfoIcon, StarIcon } from 'phosphor-react-native';

import {
  CATALOGO_ROLES_INFO,
  perfilesDesdeUsuarioAdmin,
  puedeCambiarRolDe,
  tieneErroresUsuarioAdmin,
  validarCrearUsuario,
  validarEditarUsuario,
  type PerfilFormulario,
} from '@/features/identidad/admin-reglas';
import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import {
  useActualizarUsuarioAdmin,
  useCrearUsuarioAdmin,
} from '@/features/identidad/hooks/useAdminUsuarios';
import { useDecanatos } from '@/features/identidad/hooks/useDecanatos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import {
  requiereDecanato,
  type ActualizarUsuarioAdminBody,
  type Rol,
  type UsuarioAdmin,
} from '@/features/identidad/types';
import { ApiError } from '@/shared/api/axios';
import {
  Card,
  Select,
  TextField,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  radius,
  spacing,
  type OpcionSelect,
} from '@/shared/ui';
import { BadgeRol } from './BadgeRol';

export type ModoFormularioUsuario =
  | { vista: 'crear' }
  | { vista: 'editar'; usuario: UsuarioAdmin };

export interface FormularioUsuarioAdminProps {
  modo: ModoFormularioUsuario;
  onCancelar: () => void;
  onGuardado: (resultado: {
    usuario: UsuarioAdmin;
    accion: 'creado' | 'actualizado';
    cambioPermisos: boolean;
  }) => void;
}

const PERFIL_DEFAULT: PerfilFormulario[] = [
  { rol: 'ESTUDIANTE', decanatoId: null, esPrincipal: true },
];

function mismosPerfilesFormulario(
  a: readonly PerfilFormulario[],
  b: readonly PerfilFormulario[],
): boolean {
  if (a.length !== b.length) return false;
  const mapa = new Map(a.map((p) => [p.rol, p]));
  for (const item of b) {
    const prev = mapa.get(item.rol);
    const decA = prev ? (requiereDecanato(prev.rol) ? prev.decanatoId : null) : null;
    const decB = requiereDecanato(item.rol) ? item.decanatoId : null;
    if (!prev || decA !== decB || prev.esPrincipal !== item.esPrincipal) {
      return false;
    }
  }
  return true;
}

export function FormularioUsuarioAdmin({
  modo,
  onCancelar,
  onGuardado,
}: FormularioUsuarioAdminProps) {
  const insets = useSafeAreaInsets();
  const actorId = useSesionStore((s) => s.usuario?.id);
  const decanatos = useDecanatos();
  const crear = useCrearUsuarioAdmin();
  const actualizar = useActualizarUsuarioAdmin();

  const esEdicion = modo.vista === 'editar';
  const objetivo = esEdicion ? modo.usuario : null;
  const puedeEditarRol = esEdicion && objetivo ? puedeCambiarRolDe(actorId, objetivo) : true;

  const [cedula, setCedula] = useState(objetivo ? objetivo.cedula : '');
  const [nombre, setNombre] = useState(objetivo ? objetivo.nombre : '');
  const [email, setEmail] = useState(objetivo?.email ?? '');
  const [perfiles, setPerfiles] = useState<PerfilFormulario[]>(() =>
    objetivo ? perfilesDesdeUsuarioAdmin(objetivo) : PERFIL_DEFAULT,
  );
  const [tocado, setTocado] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  useEffect(() => {
    if (modo.vista === 'editar') {
      setCedula(modo.usuario.cedula);
      setNombre(modo.usuario.nombre);
      setEmail(modo.usuario.email ?? '');
      setPerfiles(perfilesDesdeUsuarioAdmin(modo.usuario));
    } else {
      setCedula('');
      setNombre('');
      setEmail('');
      setPerfiles(PERFIL_DEFAULT);
    }
    setTocado(false);
    setErrorServidor(null);
  }, [modo]);

  const opcionesDecanato: OpcionSelect<number>[] = useMemo(
    () => (decanatos.data ?? []).map((d) => ({ valor: d.id, etiqueta: d.nombre })),
    [decanatos.data],
  );

  const perfilesNormalizados: PerfilFormulario[] = useMemo(
    () =>
      perfiles.map((p) => ({
        rol: p.rol,
        decanatoId: requiereDecanato(p.rol) ? p.decanatoId : null,
        esPrincipal: p.esPrincipal,
      })),
    [perfiles],
  );

  const errores = esEdicion
    ? validarEditarUsuario({
        nombre,
        email,
        perfiles: perfilesNormalizados,
      })
    : validarCrearUsuario({
        cedula,
        nombre,
        email,
        perfiles: perfilesNormalizados,
      });

  const cambioPermisos = Boolean(
    esEdicion &&
      objetivo &&
      !mismosPerfilesFormulario(perfilesNormalizados, perfilesDesdeUsuarioAdmin(objetivo)),
  );

  const pendiente = crear.isPending || actualizar.isPending;
  const tieneAdminSistema = perfiles.some((p) => p.rol === 'ADMIN_SISTEMA');

  function alternarRol(rolElegido: Rol) {
    if (!puedeEditarRol || pendiente) return;

    setPerfiles((actual) => {
      if (rolElegido === 'ADMIN_SISTEMA') {
        return [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }];
      }

      const sinAdminSistema = actual.filter((p) => p.rol !== 'ADMIN_SISTEMA');
      const yaExiste = sinAdminSistema.some((p) => p.rol === rolElegido);

      if (yaExiste) {
        if (sinAdminSistema.length <= 1) return actual;
        const restantes = sinAdminSistema.filter((p) => p.rol !== rolElegido);
        if (!restantes.some((p) => p.esPrincipal) && restantes[0]) {
          restantes[0] = { ...restantes[0], esPrincipal: true };
        }
        return restantes;
      }

      return [
        ...sinAdminSistema,
        {
          rol: rolElegido,
          decanatoId: null,
          esPrincipal: sinAdminSistema.length === 0,
        },
      ];
    });
  }

  function actualizarDecanato(rolObjetivo: Rol, decanatoId: number) {
    if (!puedeEditarRol || pendiente) return;
    setPerfiles((actual) =>
      actual.map((p) => (p.rol === rolObjetivo ? { ...p, decanatoId } : p)),
    );
  }

  function marcarPrincipal(rolObjetivo: Rol) {
    if (!puedeEditarRol || pendiente) return;
    setPerfiles((actual) =>
      actual.map((p) => ({ ...p, esPrincipal: p.rol === rolObjetivo })),
    );
  }

  async function guardar() {
    setTocado(true);
    setErrorServidor(null);
    if (tieneErroresUsuarioAdmin(errores)) return;

    const emailLimpio = email.trim();
    const perfilesPayload = perfilesNormalizados.map((p) => ({
      rol: p.rol,
      decanato_id: p.decanatoId,
      es_principal: p.esPrincipal,
    }));

    try {
      if (esEdicion && objetivo) {
        const body: ActualizarUsuarioAdminBody = {
          nombre: nombre.trim(),
          email: emailLimpio.length > 0 ? emailLimpio : null,
        };
        if (puedeEditarRol) {
          body.perfiles = perfilesPayload;
        }
        const guardado = await actualizar.mutateAsync({ id: objetivo.id, body });
        onGuardado({
          usuario: guardado,
          accion: 'actualizado',
          cambioPermisos,
        });
      } else {
        const guardado = await crear.mutateAsync({
          cedula: cedula.trim(),
          nombre: nombre.trim(),
          email: emailLimpio.length > 0 ? emailLimpio : null,
          perfiles: perfilesPayload,
        });
        onGuardado({
          usuario: guardado,
          accion: 'creado',
          cambioPermisos: false,
        });
      }
    } catch (e) {
      if (e instanceof ApiError) {
        setErrorServidor(e.message);
      } else {
        setErrorServidor('No pudimos guardar los cambios. Intenta de nuevo.');
      }
    }
  }

  return (
    <ThemedView variant="base" style={estilos.raiz}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={estilos.contenedor}>
          <View style={estilos.cabecera}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver a usuarios"
              onPress={onCancelar}
              disabled={pendiente}
              style={estilos.botonVolver}>
              <ArrowLeftIcon size={18} color={colors.brand.primary} weight="bold" />
              <ThemedText variant="bodySm" weight="semibold" style={estilos.textoVolver}>
                Volver a usuarios
              </ThemedText>
            </Pressable>
            <ThemedText variant="title" weight="semibold">
              {esEdicion ? 'Editar usuario' : 'Nuevo usuario'}
            </ThemedText>
            <ThemedText variant="bodySm" tone="secondary">
              {esEdicion
                ? 'Actualiza la identidad, perfiles combinados o decanatos asignados.'
                : 'Pre-aprovisiona una cuenta con uno o varios perfiles antes de su primer inicio de sesión.'}
            </ThemedText>
          </View>

          <Card padding="lg" style={estilos.tarjeta}>
            {esEdicion && objetivo ? (
              <View style={estilos.bloqueSoloLectura}>
                <ThemedText variant="bodySm" weight="medium">
                  Cédula
                </ThemedText>
                <View style={estilos.campoFijo}>
                  <ThemedText variant="body" weight="medium">
                    {objetivo.cedula}
                  </ThemedText>
                  <ThemedText variant="caption" tone="secondary">
                    Identificador institucional (inmutable)
                  </ThemedText>
                </View>
              </View>
            ) : (
              <TextField
                label="Cédula"
                value={cedula}
                onChangeText={setCedula}
                placeholder="Ej. 30065516"
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!pendiente}
                error={tocado ? errores.cedula : undefined}
              />
            )}

            <TextField
              label="Nombre completo"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej. Antonio Camacho"
              editable={!pendiente}
              error={tocado ? errores.nombre : undefined}
            />

            <TextField
              label="Correo institucional (opcional)"
              value={email}
              onChangeText={setEmail}
              placeholder="usuario@unimar.edu.ve"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!pendiente}
              error={tocado ? errores.email : undefined}
            />

            <View style={estilos.grupo}>
              <ThemedText variant="bodySm" weight="medium">
                Roles en la plataforma
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                Selecciona uno o varios roles combinables. Administrador del sistema es exclusivo.
              </ThemedText>
              <View style={estilos.grillaRoles}>
                {CATALOGO_ROLES_INFO.map((info) => {
                  const activo = perfiles.some((p) => p.rol === info.rol);
                  const deshabilitado = !puedeEditarRol || pendiente;
                  return (
                    <Pressable
                      key={info.rol}
                      accessibilityRole="button"
                      accessibilityLabel={`Rol ${etiquetaRol(info.rol)}`}
                      accessibilityState={{ selected: activo, disabled: deshabilitado }}
                      disabled={deshabilitado}
                      onPress={() => alternarRol(info.rol)}
                      style={[
                        estilos.opcionRol,
                        activo && estilos.opcionRolActiva,
                        deshabilitado && estilos.opcionRolDeshabilitada,
                      ]}>
                      <View style={estilos.opcionRolCabe}>
                        <ThemedText
                          variant="bodySm"
                          weight="semibold"
                          style={activo ? estilos.textoRolActivo : undefined}>
                          {etiquetaRol(info.rol)}
                        </ThemedText>
                        {activo ? (
                          <CheckIcon size={15} color={colors.brand.primary} weight="bold" />
                        ) : null}
                      </View>
                      <ThemedText variant="caption" tone="secondary">
                        {info.rol === 'ADMIN_SISTEMA'
                          ? 'Rol exclusivo'
                          : info.requiereDecanato
                            ? 'Con decanato'
                            : 'Alcance institucional'}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
              {tieneAdminSistema ? (
                <View style={estilos.avisoInline}>
                  <InfoIcon size={16} color={colors.brand.primary} />
                  <ThemedText variant="caption" style={estilos.avisoTexto}>
                    Administrador del sistema es exclusivo y no se puede combinar con otros roles.
                  </ThemedText>
                </View>
              ) : null}
              {tocado && errores.perfiles ? (
                <ThemedText variant="caption" style={estilos.errorCampo}>
                  {errores.perfiles}
                </ThemedText>
              ) : null}
              {esEdicion && !puedeEditarRol ? (
                <View style={estilos.avisoInline}>
                  <InfoIcon size={16} color={colors.brand.primary} />
                  <ThemedText variant="caption" style={estilos.avisoTexto}>
                    No puedes cambiar tu propio rol de administrador del sistema.
                  </ThemedText>
                </View>
              ) : null}
            </View>

            <View style={estilos.grupo}>
              <ThemedText variant="bodySm" weight="medium">
                Perfiles asignados
              </ThemedText>
              <View style={estilos.listaPerfiles}>
                {perfiles.map((perfil) => {
                  const necesitaDecanato = requiereDecanato(perfil.rol);
                  const errorDec = tocado ? errores.decanatosPorRol?.[perfil.rol] : undefined;
                  return (
                    <View key={perfil.rol} style={estilos.tarjetaPerfil}>
                      <View style={estilos.perfilCabe}>
                        <BadgeRol rol={perfil.rol} />
                        {perfiles.length > 1 ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Marcar ${etiquetaRol(perfil.rol)} como principal`}
                            accessibilityState={{
                              selected: perfil.esPrincipal,
                              disabled: !puedeEditarRol || pendiente,
                            }}
                            disabled={!puedeEditarRol || pendiente}
                            onPress={() => marcarPrincipal(perfil.rol)}
                            style={[
                              estilos.pillPrincipal,
                              perfil.esPrincipal && estilos.pillPrincipalActiva,
                            ]}>
                            <StarIcon
                              size={13}
                              color={
                                perfil.esPrincipal
                                  ? colors.brand.primary
                                  : colors.text.secondary
                              }
                              weight={perfil.esPrincipal ? 'fill' : 'regular'}
                            />
                            <ThemedText
                              variant="caption"
                              weight="semibold"
                              style={
                                perfil.esPrincipal ? estilos.textoRolActivo : undefined
                              }>
                              {perfil.esPrincipal ? 'Principal' : 'Hacer principal'}
                            </ThemedText>
                          </Pressable>
                        ) : null}
                      </View>

                      {necesitaDecanato ? (
                        <>
                          <Select<number>
                            valor={perfil.decanatoId ?? undefined}
                            opciones={opcionesDecanato}
                            onChange={(v) => actualizarDecanato(perfil.rol, v)}
                            placeholder="Selecciona un decanato"
                            titulo={`Decanato · ${etiquetaRol(perfil.rol)}`}
                            disabled={pendiente || !puedeEditarRol}
                          />
                          {errorDec ? (
                            <ThemedText variant="caption" style={estilos.errorCampo}>
                              {errorDec}
                            </ThemedText>
                          ) : null}
                        </>
                      ) : (
                        <View style={estilos.cajaGlobal}>
                          <ThemedText variant="bodySm" tone="secondary">
                            Este rol no pertenece a un decanato específico.
                          </ThemedText>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>

            {cambioPermisos ? (
              <View style={estilos.avisoInline}>
                <InfoIcon size={16} color={colors.brand.primary} />
                <ThemedText variant="caption" style={estilos.avisoTexto}>
                  Los cambios de perfiles o decanatos se reflejarán al recargar o iniciar sesión nuevamente.
                </ThemedText>
              </View>
            ) : null}

            {errorServidor ? (
              <View style={estilos.cajaErrorServidor}>
                <ThemedText variant="bodySm" style={estilos.errorCampo}>
                  {errorServidor}
                </ThemedText>
              </View>
            ) : null}

            <View style={estilos.botones}>
              <ThemedButton
                title="Cancelar"
                variant="ghost"
                size="md"
                onPress={onCancelar}
                disabled={pendiente}
              />
              <ThemedButton
                title={esEdicion ? 'Guardar cambios' : 'Crear usuario'}
                size="md"
                loading={pendiente}
                disabled={pendiente}
                onPress={() => void guardar()}
              />
            </View>
          </Card>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scroll: {
    padding: spacing.lg,
  },
  contenedor: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    gap: spacing.lg,
  },
  cabecera: {
    gap: spacing.xs,
  },
  botonVolver: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
  },
  textoVolver: {
    color: colors.brand.primary,
  },
  tarjeta: {
    gap: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  bloqueSoloLectura: {
    gap: spacing.xs,
  },
  campoFijo: {
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: 2,
  },
  grupo: {
    gap: spacing.sm,
  },
  grillaRoles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  opcionRol: {
    flexBasis: '48%',
    flexGrow: 1,
    minWidth: 160,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.bg.surface,
    gap: 2,
  },
  opcionRolCabe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  opcionRolActiva: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.surfaceBlue,
  },
  opcionRolDeshabilitada: {
    opacity: 0.65,
  },
  textoRolActivo: {
    color: colors.brand.primary,
  },
  listaPerfiles: {
    gap: spacing.sm,
  },
  tarjetaPerfil: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.bg.surface,
    padding: spacing.md,
    gap: spacing.sm,
  },
  perfilCabe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pillPrincipal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.bg.canvas,
  },
  pillPrincipalActiva: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.surfaceBlue,
  },
  cajaGlobal: {
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  avisoInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  avisoTexto: {
    flex: 1,
    color: colors.brand.primary,
  },
  cajaErrorServidor: {
    backgroundColor: '#FEE2E2',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  errorCampo: {
    color: colors.status.danger,
  },
  botones: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
