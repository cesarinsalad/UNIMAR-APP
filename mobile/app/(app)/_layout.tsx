import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Redirect, Stack, router, usePathname } from 'expo-router';

import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { RegistrarDispositivoBoot } from '@/features/notificaciones/components/RegistrarDispositivoBoot';
import { CampanaConBadge } from '@/features/notificaciones/components/CampanaConBadge';
import { useNoLeidas } from '@/features/notificaciones/hooks/useNoLeidas';
import { EnDesarrollo } from '@/pantallas/EnDesarrollo';
import { tomarRutaPendiente } from '@/shared/notifications/pendingLink';
import { BarraInstitucional } from '@/shared/ui/BarraInstitucional';
import { colors, radius, spacing } from '@/shared/ui';
import { ThemedText } from '@/shared/ui/ThemedText';

export default function AppLayout() {
  const token = useSesionStore((s) => s.token);
  const usuario = useSesionStore((s) => s.usuario);
  const permisos = usePermisos();
  const enDesarrollo = permisos.estaEnDesarrollo;
  const esAdminSistema = permisos.esAdminSistema;
  const totalNoLeidas = useNoLeidas(!enDesarrollo && !esAdminSistema);
  const pathname = usePathname();
  const enAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  // Oculto no solo dentro de la consola, sino también en los editores de
  // staff (los [id]/nuevo ya traen la acción "Editar" o su propio header,
  // y el botón duplicado quedaba encimado sobre esa capa).
  const enGestion = pathname.startsWith('/gestion');
  const enEditorStaff =
    pathname.startsWith('/comunicados/nuevo') || pathname.startsWith('/eventos/nuevo');
  // El asistente de comunicados es un modo de concentración: su propia
  // cabecera sustituye la chapa institucional y aporta el inset superior.
  const enEditorComunicado =
    Platform.OS !== 'web' && pathname === '/comunicados/nuevo';
  // En la propia bandeja la campana se apuntaría a sí misma: se retira.
  const enNotificaciones = pathname.startsWith('/notificaciones');

  useEffect(() => {
    // Este layout solo está montado si hay sesión, así que al consumir la
    // cola sabemos que la hidratación y el router ya están listos.
    const ruta = tomarRutaPendiente();
    // Los roles en desarrollo y ADMIN_SISTEMA no navegan a vistas de la app.
    if (!ruta || enDesarrollo || esAdminSistema) return;
    const t = setTimeout(() => {
      router.push(ruta as Parameters<typeof router.push>[0]);
    }, 0);
    return () => clearTimeout(t);
  }, [enDesarrollo, esAdminSistema]);

  if (!token) {
    return <Redirect href="/login" />;
  }

  if (enDesarrollo) {
    return usuario ? (
      <EnDesarrollo rol={usuario.rol} nombre={usuario.nombre} />
    ) : (
      <Redirect href="/login" />
    );
  }

  if (esAdminSistema && !enAdmin) {
    return <Redirect href={'/admin' as never} />;
  }

  return (
    <>
      {esAdminSistema ? null : <RegistrarDispositivoBoot />}
      <View style={estilos.col}>
        {enEditorComunicado ? null : (
          <BarraInstitucional
            action={
              esAdminSistema ? undefined : (
                <View style={estilos.accionesBarra}>
                  {/* Gestión (COMUNICADOR/ADMIN): la puerta de la consola de
                      staff. Se oculta dentro de la propia consola y de los
                      editores (redundante). */}
                  {permisos.puedeCrearComunicado && !enGestion && !enEditorStaff ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Panel de gestión"
                      onPress={() => router.push('/gestion' as never)}>
                      <View style={estilos.botonGestion}>
                        <ThemedText
                          variant="caption"
                          weight="semibold"
                          style={estilos.botonGestionTexto}>
                          Gestión
                        </ThemedText>
                      </View>
                    </Pressable>
                  ) : null}
                  {enNotificaciones ? null : (
                    <CampanaConBadge
                      total={totalNoLeidas.data?.total ?? 0}
                      tono="azul"
                      compacto
                      tamano={20}
                    />
                  )}
                </View>
              )
            }
          />
        )}
        <Stack
          screenOptions={{ headerShown: false }}
          screenLayout={({ children }) => (
            <View style={estilos.stack}>{children}</View>
          )}>
          {/*Detalle de evento = anfitrión de la HojaEvento: transparente
             para que la pantalla previa quede visible tras el dim.*/}
          <Stack.Screen
            name="eventos/[id]"
            options={{
              presentation: 'transparentModal',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
        </Stack>
      </View>
    </>
  );
}

const estilos = StyleSheet.create({
  col: { flex: 1 },
  stack: { flex: 1 },
  accionesBarra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  // Botón "Gestión" sobre el azul de la barra: contorno blanco translúcido.
  botonGestion: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  botonGestionTexto: { color: colors.text.onPrimary },
});