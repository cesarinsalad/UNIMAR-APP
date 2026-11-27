import { useEffect, useRef, useState } from 'react';
import { AppState, Image, Platform, StyleSheet, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClientProvider } from '@tanstack/react-query';

import { useFonts } from 'expo-font';
import { evaluarAccesoWeb, primerPerfilWeb } from '@/shared/lib/accesoWeb';
import { useEstilosGlobalesWeb } from '@/shared/lib/estilosGlobalesWeb';
import { esRolWeb } from '@/features/identidad/types';
import {
  estaOperacionBiometricaEnCurso,
  useSesionStore,
} from '@/features/identidad/store/sesion.store';
import { VistaBloqueoBiometrico } from '@/features/identidad/components/VistaBloqueoBiometrico';
import { VistaSoloMovil } from '@/shared/ui/VistaSoloMovil';
import { ProveedorTeclado } from '@/shared/ui/ProveedorTeclado';
import { colors } from '@/shared/ui';
import SplashLogo from '../assets/images/splash-icon.png';
import { iniciarPersistenciaCacheOffline } from '@/shared/api/cacheOffline';
import { queryClient } from '@/shared/api/queryClient';
import {
  ensureCanalAndroid,
  prepararRutaInicial,
  registrarListenersPush,
} from '@/shared/notifications';

if (Platform.OS !== 'web') {
  void SplashScreen.preventAutoHideAsync().catch(() => undefined);
}

/**
 * Compuerta por plataforma en web (no toca nativo — el branch de
 * Platform.OS sale antes de llegar a la decisión; hook order estable en
 * ambas plataformas). La web es plataforma de staff: consola de Gestión
 * + su flujo editorial. Un estudiante que navega desde el navegador NO
 * ve el feed/tabs: pantalla "solo móvil". Un staff fuera de las rutas
 * de gestión rebota a la consola. La decisión la centraliza
 * evaluarAccesoWeb (tests propias en shared/lib/accesoWeb.test.ts).
 */
/** Resultado de la compuerta: qué renderiza el root en web. */
type VistaWeb = 'normal' | 'soloMovil' | 'irGestion' | 'irAdmin';

function usarPuertaWeb(webVerificado: boolean): VistaWeb {
  const usuario = useSesionStore((s) => s.usuario);
  const perfiles = useSesionStore((s) => s.perfiles);
  const cambiandoPerfil = useSesionStore((s) => s.cambiandoPerfil);
  const rutaActual = usePathname();
  if (Platform.OS !== 'web') return 'normal';
  if (cambiandoPerfil) return 'normal';
  const rolActivo = usuario?.rol ?? null;
  if (!webVerificado && rolActivo && !esRolWeb(rolActivo) && primerPerfilWeb(perfiles)) {
    return 'normal';
  }
  switch (evaluarAccesoWeb(rutaActual, rolActivo)) {
    case 'bloquear':
      return 'soloMovil';
    case 'irGestion':
      return 'irGestion';
    case 'irAdmin':
      return 'irAdmin';
    default:
      return 'normal';
  }
}

export default function RootLayout() {
  const hidratado = useSesionStore((s) => s.hidratado);
  const hydrate = useSesionStore((s) => s.hydrate);
  useEstilosGlobalesWeb();
  const [listenersActivos, setListenersActivos] = useState(false);
  const [webVerificado, setWebVerificado] = useState(false);
  const [fuenteCargada] = useFonts({
    // TTFs locales (equivalentes a las variantes de @expo-google-fonts;
    // mismas keys para el theme). Viven en assets/ (no node_modules) para
    // que el export web no las coloque bajo rutas ignoradas por wrangler.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Montserrat_300Light: require('../assets/fonts/Montserrat_300Light.ttf'),
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Montserrat_400Regular: require('../assets/fonts/Montserrat_400Regular.ttf'),
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Montserrat_500Medium: require('../assets/fonts/Montserrat_500Medium.ttf'),
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Montserrat_600SemiBold: require('../assets/fonts/Montserrat_600SemiBold.ttf'),
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Montserrat_700Bold: require('../assets/fonts/Montserrat_700Bold.ttf'),
    // Itálicas explícitas: sin estos TTF, `fontStyle: 'italic'` hace que
    // Android resuelva la fuente del sistema en los spans de Markdown.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Montserrat_400Regular_Italic: require('../assets/fonts/Montserrat_400Regular_Italic.ttf'),
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    Montserrat_600SemiBold_Italic: require('../assets/fonts/Montserrat_600SemiBold_Italic.ttf'),
  });

  useEffect(() => {
    if (!fuenteCargada) return;
    void (async () => {
      await ensureCanalAndroid();
      await hydrate();
      await prepararRutaInicial();
      setListenersActivos(true);
      await SplashScreen.hideAsync().catch(() => undefined);
    })();
  }, [hydrate, fuenteCargada]);

  useEffect(() => {
    return iniciarPersistenciaCacheOffline(queryClient, () => {
      const u = useSesionStore.getState().usuario;
      return u ? { usuarioId: u.id, perfilId: u.perfil_id ?? null } : null;
    });
  }, []);

  useEffect(() => {
    if (!listenersActivos) return;
    const cleanup = registrarListenersPush();
    return cleanup;
  }, [listenersActivos]);

  // Web gate: al bloquear, la pantalla REEMPLAZA al Stack (las pantallas de
  // la app ni se montan). Cuando requiere ir a Gestión, se mantiene el Stack
  // montado y se redirige de forma imperativa para no reiniciar el router raíz.
  // Nativo: siempre 'normal'.
  // La llamada va ARRIBA del early return del splash: es un hook compuesto
  // (useSesionStore + usePathname) y su orden de hooks debe ser estable en
  // todos los renders — abajo del return crasheaba con React #310 ("Rendered
  // more hooks than during the previous render") en cuanto hidrataba.
  const puerta = usarPuertaWeb(webVerificado);
  const rutaActual = usePathname();
  const token = useSesionStore((s) => s.token);
  const usuario = useSesionStore((s) => s.usuario);
  const cargarPerfiles = useSesionStore((s) => s.cargarPerfiles);
  const cambiarPerfil = useSesionStore((s) => s.cambiarPerfil);
  const bloqueadoPorBiometria = useSesionStore((s) => s.bloqueadoPorBiometria);
  const rutaActualRef = useRef(rutaActual);
  rutaActualRef.current = rutaActual;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (!token) {
      setWebVerificado(false);
      return;
    }
    if (!hidratado || !usuario) return;

    if (esRolWeb(usuario.rol)) {
      if (useSesionStore.getState().perfiles.length === 0 && !webVerificado) {
        void cargarPerfiles();
      }
      if (!webVerificado) {
        setWebVerificado(true);
      }
      return;
    }

    if (webVerificado) return;

    let cancelado = false;
    void (async () => {
      try {
        const actuales = useSesionStore.getState().perfiles;
        const lista = actuales.length > 0 ? actuales : await cargarPerfiles();
        const perfilWeb = primerPerfilWeb(lista);
        if (perfilWeb && !cancelado) {
          await cambiarPerfil(perfilWeb.id);
        }
      } catch {
        // Ante error de red o cambio, cae a VistaSoloMovil sin reintentar en bucle.
      } finally {
        if (!cancelado) {
          setWebVerificado(true);
        }
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [hidratado, token, usuario, webVerificado, cargarPerfiles, cambiarPerfil]);

  useEffect(() => {
    if (!hidratado || !fuenteCargada || bloqueadoPorBiometria) return;
    if (puerta === 'irGestion') {
      router.replace('/gestion' as never);
    } else if (puerta === 'irAdmin') {
      router.replace('/admin' as never);
    }
  }, [hidratado, fuenteCargada, bloqueadoPorBiometria, puerta, rutaActual]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let backgroundAt: number | null = null;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background') {
        const ruta = rutaActualRef.current;
        const enEditorConPicker =
          ruta.startsWith('/comunicados/nuevo') || ruta.startsWith('/eventos/nuevo');
        if (!estaOperacionBiometricaEnCurso() && !enEditorConPicker) {
          backgroundAt = Date.now();
        }
        return;
      }
      if (nextState === 'active' && backgroundAt !== null) {
        const transcurrido = Date.now() - backgroundAt;
        backgroundAt = null;
        if (transcurrido >= 1500 && !estaOperacionBiometricaEnCurso()) {
          useSesionStore.getState().bloquearPorBiometria();
        }
      }
    });
    return () => sub.remove();
  }, []);

  // El editor de comunicados y la consola /admin ocultan la chapa azul y
  // usan una cabecera clara: la barra de estado pasa a iconos oscuros.
  const editorEnfocado =
    Platform.OS !== 'web' &&
    !bloqueadoPorBiometria &&
    (rutaActual === '/comunicados/nuevo' || rutaActual.startsWith('/admin'));

  // No mostrar "Solo móvil" en web mientras aún cargamos o activamos un perfil web.
  const verificandoWeb =
    Platform.OS === 'web' &&
    Boolean(token) &&
    Boolean(usuario) &&
    !esRolWeb(usuario!.rol) &&
    !webVerificado;

  if (!hidratado || !fuenteCargada || verificandoWeb) {
    // Réplica del splash nativo (Expo Go no permite boot splash custom):
    // fondo azul corporativo + logo vertical blanco centrado.
    return (
      <View style={styles.splash}>
        <Image source={SplashLogo} style={styles.splashLogo} resizeMode="contain" />
      </View>
    );
  }

  return (
    <ProveedorTeclado>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <StatusBar style={editorEnfocado ? 'dark' : 'light'} />
            {bloqueadoPorBiometria ? (
              <VistaBloqueoBiometrico />
            ) : puerta === 'soloMovil' ? (
              <VistaSoloMovil />
            ) : (
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.bg.canvas },
                }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(app)" />
              </Stack>
            )}
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ProveedorTeclado>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.brand.primary },
  splash: {
    flex: 1,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashLogo: { width: 240, height: 240 },
});