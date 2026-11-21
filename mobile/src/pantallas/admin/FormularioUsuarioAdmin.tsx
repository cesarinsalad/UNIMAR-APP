import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeftIcon, InfoIcon } from 'phosphor-react-native';

import {
  CATALOGO_ROLES_INFO,
  puedeCambiarRolDe,
  tieneErroresUsuarioAdmin,
  validarCrearUsuario,
  validarEditarUsuario,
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
  const [rol, setRol] = useState<Rol>(objetivo ? objetivo.rol : 'ESTUDIANTE');
  const [decanatoId, setDecanatoId] = useState<number | null>(
    objetivo ? objetivo.decanatoId : null,
  );
  const [tocado, setTocado] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  useEffect(() => {
    if (modo.vista === 'editar') {
      setCedula(modo.usuario.cedula);
      setNombre(modo.usuario.nombre);
      setEmail(modo.usuario.email ?? '');
      setRol(modo.usuario.rol);
      setDecanatoId(modo.usuario.decanatoId);
    } else {
      setCedula('');
      setNombre('');
      setEmail('');
      setRol('ESTUDIANTE');
      setDecanatoId(null);
    }
    setTocado(false);
    setErrorServidor(null);
  }, [modo]);

  const opcionesDecanato: OpcionSelect<number>[] = useMemo(
    () => (decanatos.data ?? []).map((d) => ({ valor: d.id, etiqueta: d.nombre })),
    [decanatos.data],
  );

  const necesitaDecanato = requiereDecanato(rol);
  const decanatoEfectivo = necesitaDecanato ? decanatoId : null;

  const errores = esEdicion
    ? validarEditarUsuario({
        nombre,
        email,
        rol,
        decanatoId: decanatoEfectivo,
      })
    : validarCrearUsuario({
        cedula,
        nombre,
        email,
        rol,
        decanatoId: decanatoEfectivo,
      });

  const cambioPermisos = Boolean(
    esEdicion &&
      objetivo &&
      (rol !== objetivo.rol || decanatoEfectivo !== objetivo.decanatoId),
  );

  const pendiente = crear.isPending || actualizar.isPending;

  function seleccionarRol(nuevoRol: Rol) {
    if (!puedeEditarRol || pendiente) return;
    setRol(nuevoRol);
    if (!requiereDecanato(nuevoRol)) {
      setDecanatoId(null);
    }
  }

  async function guardar() {
    setTocado(true);
    setErrorServidor(null);
    if (tieneErroresUsuarioAdmin(errores)) return;

    const emailLimpio = email.trim();
    try {
      if (esEdicion && objetivo) {
        const body: ActualizarUsuarioAdminBody = {
          nombre: nombre.trim(),
          email: emailLimpio.length > 0 ? emailLimpio : null,
          decanato_id: decanatoEfectivo,
        };
        if (puedeEditarRol) {
          body.rol = rol;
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
          rol,
          decanato_id: decanatoEfectivo,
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
                ? 'Actualiza la identidad, rol o decanato asignado.'
                : 'Pre-aprovisiona una cuenta antes de su primer inicio de sesión.'}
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
                placeholder="Ej. 30065516 o V-19000111"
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
              placeholder="Ej. María Docente"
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
                Rol en la plataforma
              </ThemedText>
              <View style={estilos.grillaRoles}>
                {CATALOGO_ROLES_INFO.map((info) => {
                  const activo = rol === info.rol;
                  const deshabilitado = !puedeEditarRol || pendiente;
                  return (
                    <Pressable
                      key={info.rol}
                      accessibilityRole="button"
                      accessibilityLabel={`Rol ${etiquetaRol(info.rol)}`}
                      accessibilityState={{ selected: activo, disabled: deshabilitado }}
                      disabled={deshabilitado}
                      onPress={() => seleccionarRol(info.rol)}
                      style={[
                        estilos.opcionRol,
                        activo && estilos.opcionRolActiva,
                        deshabilitado && estilos.opcionRolDeshabilitada,
                      ]}>
                      <ThemedText
                        variant="bodySm"
                        weight="semibold"
                        style={activo ? estilos.textoRolActivo : undefined}>
                        {etiquetaRol(info.rol)}
                      </ThemedText>
                      <ThemedText variant="caption" tone="secondary">
                        {info.requiereDecanato ? 'Con decanato' : 'Alcance institucional'}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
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
                Decanato
              </ThemedText>
              {necesitaDecanato ? (
                <>
                  <Select<number>
                    valor={decanatoId ?? undefined}
                    opciones={opcionesDecanato}
                    onChange={(v) => setDecanatoId(v)}
                    placeholder="Selecciona un decanato"
                    titulo="Seleccionar decanato"
                    disabled={pendiente}
                  />
                  {tocado && errores.decanatoId ? (
                    <ThemedText variant="caption" style={estilos.errorCampo}>
                      {errores.decanatoId}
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

            {cambioPermisos ? (
              <View style={estilos.avisoInline}>
                <InfoIcon size={16} color={colors.brand.primary} />
                <ThemedText variant="caption" style={estilos.avisoTexto}>
                  El cambio de rol o decanato se aplicará en el próximo inicio de sesión del usuario.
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
