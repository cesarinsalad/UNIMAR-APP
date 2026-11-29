import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CompassIcon } from 'phosphor-react-native';

import { colors, elevation, radius } from '@/shared/ui';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';

import { lugarPorId } from '../catalogo';
import type { ComandoMapa3D } from '../escena3d/constantes';
import { montarMapa3D, type ControladorMapa3D } from '../escena3d/escena';
import type { Lugar, TipoLugar } from '../types';

export interface MapaCampusHandle {
  enfocar: (lugar: Lugar) => void;
  acercar: () => void;
  alejar: () => void;
  recentrar: () => void;
  alternarVista3D: () => boolean;
}

/**
 * Variante Web del mapa: monta directamente el mismo motor 3D WebGL2 (Three.js)
 * dentro del contenedor HTML, garantizando paridad visual 1-a-1 con móvil.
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
  const contenedorRef = useRef<View>(null);
  const ctrlRef = useRef<ControladorMapa3D | null>(null);
  const vista3DRef = useRef(true);
  const onTocarRef = useRef(onTocarLugar);
  onTocarRef.current = onTocarLugar;
  const [bearing, setBearing] = useState(-28);
  const reducido = useMovimientoReducido();

  useEffect(() => {
    const el = contenedorRef.current as unknown as HTMLElement | null;
    if (!el || typeof HTMLElement === 'undefined' || !(el instanceof HTMLElement)) return;

    const ctrl = montarMapa3D(el, {
      onSelect: (id) => {
        const lugar = id ? (lugarPorId(id) ?? null) : null;
        onTocarRef.current(lugar);
      },
      onCamera: (info) => {
        setBearing(info.bearing);
        vista3DRef.current = info.vista3D;
      },
    });
    ctrlRef.current = ctrl;
    return () => {
      ctrl.destruir();
      ctrlRef.current = null;
    };
  }, []);

  const despachar = useCallback((cmd: ComandoMapa3D) => {
    ctrlRef.current?.ejecutar(cmd);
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

  return (
    <View style={estilos.contenedor}>
      <View
        ref={contenedorRef}
        style={estilos.escena}
        accessible
        accessibilityRole="image"
        accessibilityLabel="Mapa 3D interactivo del campus UNIMAR"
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
  contenedor: { flex: 1, overflow: 'hidden', backgroundColor: '#ECF4E8' },
  escena: { flex: 1 },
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
