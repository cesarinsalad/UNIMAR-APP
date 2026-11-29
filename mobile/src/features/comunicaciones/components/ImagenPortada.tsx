import { useEffect, useState, type ReactNode } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { MOVIMIENTO } from '@/shared/ui/movimiento';
import { Skeleton } from '@/shared/ui/skeletons';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';

import { fuenteImagen } from '../api/adjuntos.api';

interface Props {
  url: string;
  style?: StyleProp<ViewStyle>;
  resizeMode?: ImageProps['resizeMode'];
  onError?: () => void;
  children?: ReactNode;
}

/**
 * Portada con fundido de decodificación.
 *
 * `usePortada` resuelve la URL firmada antes de que el archivo esté
 * descargado. Retirar el skeleton en ese momento deja un hueco del color de
 * la superficie hasta que `Image` termina de decodificar. Aquí el skeleton
 * sigue montado hasta `onLoad` y la imagen emerge con una transición breve.
 *
 * Solo se anima opacidad; el contenedor conserva las dimensiones/recorte que
 * la tarjeta ya define. El slot es el mismo para los cuatro formatos del
 * feed y del lector.
 */
export function ImagenPortada({
  url,
  style,
  resizeMode = 'cover',
  onError,
  children,
}: Props) {
  const [cargada, setCargada] = useState(false);
  const reducido = useMovimientoReducido();

  useEffect(() => {
    setCargada(false);
  }, [url]);

  return (
    <View style={[estilos.contenedor, style]}>
      {!cargada ? (
        <Skeleton testID="portada-skeleton" style={StyleSheet.absoluteFill} />
      ) : null}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          !reducido && estilos.transicion,
          { opacity: cargada ? 1 : 0 },
        ]}>
        <Image
          source={fuenteImagen(url)}
          resizeMode={resizeMode}
          onLoad={() => setCargada(true)}
          onError={onError}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    position: 'relative',
    overflow: 'hidden',
  },
  transicion: {
    transitionProperty: 'opacity',
    transitionDuration: `${MOVIMIENTO.entrada}ms`,
    transitionTimingFunction: 'ease-out',
  },
});
