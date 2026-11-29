import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { CompassIcon } from 'phosphor-react-native';

import { colors, elevation, radius } from '@/shared/ui';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';

import { lugarPorId } from '../catalogo';
import type { ComandoMapa3D, EventoMapa3D } from '../escena3d/constantes';
import { VISOR_MAPA_3D_HTML } from '../escena3d/visor.generated';
import type { Lugar, TipoLugar } from '../types';

export interface MapaCampusHandle {
  /** Vuela suavemente hacia el lugar y lo encuadra por encima de la tarjeta. */
  enfocar: (lugar: Lugar) => void;
  acercar: () => void;
  alejar: () => void;
  /** Vuelve a la vista general 3D del campus. */
  recentrar: () => void;
  /** Alterna entre perspectiva 3D inclinada y planta cenital 2D. */
  alternarVista3D: () => boolean;
}

/**
 * Mapa 3D real offline del campus UNIMAR en WebGL2 (Three.js dentro de
 * WebView hardware-accelerated): techos inclinados reales con textura de
 * teja criolla, portones/rejas en X, muros rotulados, árboles orgánicos,
 * sombras suaves y gestos nativos con rotación libre 360°.
 */
export function MapaCampus({
  ref,
  seleccionadoId,
  tiposVisibles,
  onTocarLugar,
}: {
  ref?: Ref<MapaCampusHandle>;
  seleccionadoId: string | null;
  tiposVisibles: ReadonlySet<TipoLugar> | null;
  onTocarLugar: (lugar: Lugar | null) => void;
}) {
  const webViewRef = useRef<WebView>(null);
  const listoRef = useRef(false);
  const pendientesRef = useRef<ComandoMapa3D[]>([]);
  const vista3DRef = useRef(true);
  const [bearing, setBearing] = useState(-28);
  const reducido = useMovimientoReducido();

  const despachar = useCallback((cmd: ComandoMapa3D) => {
    if (!listoRef.current || !webViewRef.current) {
      pendientesRef.current.push(cmd);
      return;
    }
    webViewRef.current.injectJavaScript(
      `window.__UNIMAR_MAPA__?.comando(${JSON.stringify(cmd)}); true;`,
    );
  }, []);

  useEffect(() => {
    despachar({ type: 'seleccionar', id: seleccionadoId });
  }, [seleccionadoId, despachar]);

  useEffect(() => {
    despachar({
      type: 'filtrar',
      tipos: tiposVisibles ? Array.from(tiposVisibles) : null,
    });
  }, [tiposVisibles, despachar]);

  useEffect(() => {
    despachar({ type: 'reducirMovimiento', reducido });
  }, [despachar, reducido]);

  useImperativeHandle(
    ref,
    () => ({
      enfocar: (lugar) => despachar({ type: 'enfocar', id: lugar.id }),
      acercar: () => despachar({ type: 'acercar' }),
      alejar: () => despachar({ type: 'alejar' }),
      recentrar: () => {
        vista3DRef.current = true;
        despachar({ type: 'recentrar' });
      },
      alternarVista3D: () => {
        const proximo = !vista3DRef.current;
        vista3DRef.current = proximo;
        despachar({ type: 'alternarVista3D', vista3D: proximo });
        return proximo;
      },
    }),
    [despachar],
  );

  const alRecibirMensaje = useCallback(
    (e: WebViewMessageEvent) => {
      let ev: EventoMapa3D;
      try {
        ev = JSON.parse(e.nativeEvent.data) as EventoMapa3D;
      } catch {
        return;
      }

      if (ev.type === 'ready') {
        listoRef.current = true;
        const cola = pendientesRef.current;
        pendientesRef.current = [];
        for (const cmd of cola) {
          webViewRef.current?.injectJavaScript(
            `window.__UNIMAR_MAPA__?.comando(${JSON.stringify(cmd)}); true;`,
          );
        }
        return;
      }

      if (ev.type === 'select') {
        const lugar = ev.id ? (lugarPorId(ev.id) ?? null) : null;
        onTocarLugar(lugar);
        return;
      }

      if (ev.type === 'camera') {
        setBearing(ev.bearing);
        vista3DRef.current = ev.vista3D;
      }
    },
    [onTocarLugar],
  );

  return (
    <View style={estilos.contenedor}>
      <WebView
        ref={webViewRef}
        source={{ html: VISOR_MAPA_3D_HTML }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled={false}
        androidLayerType="hardware"
        scrollEnabled={false}
        overScrollMode="never"
        bounces={false}
        mixedContentMode="never"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        onMessage={alRecibirMensaje}
        style={estilos.mapa}
      />
      {Math.abs(bearing) > 2 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Restablecer orientación inicial"
          onPress={() => despachar({ type: 'restablecerNorte' })}
          style={({ pressed }) => [estilos.brujula, pressed && estilos.brujulaPresionada]}>
          <View style={{ transform: [{ rotate: `${-bearing}deg` }] }}>
            <CompassIcon size={22} color={colors.brand.primary} weight="duotone" />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#ECF4E8' },
  mapa: { flex: 1, backgroundColor: '#ECF4E8' },
  brujula: {
    position: 'absolute',
    top: 152,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.sm,
  },
  brujulaPresionada: { opacity: 0.82 },
});
