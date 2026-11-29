/**
 * Cubic-bezier puro (sin importar `Easing` de Reanimated): así el módulo de
 * tokens también carga en los tests que sustituyen Reanimated por un mock
 * mínimo.
 *
 * La curva devuelta y sus ayudantes llevan la directiva `'worklet'` porque
 * Reanimated rechaza cualquier easing que no lo sea: lo comprueba al encadenar
 * `.easing()` en las layout animations y al ejecutar `withTiming` en el hilo
 * de UI. El plugin de Worklets (que `babel-preset-expo` añade solo) compila
 * estas funciones.
 */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curva = (t: number, a1: number, a2: number) => {
    'worklet';
    const inversa = 1 - t;
    return 3 * inversa * inversa * t * a1 + 3 * inversa * t * t * a2 + t * t * t;
  };
  const derivada = (t: number, a1: number, a2: number) => {
    'worklet';
    const inversa = 1 - t;
    return (
      3 * inversa * inversa * a1 +
      6 * inversa * t * (a2 - a1) +
      3 * t * t * (1 - a2)
    );
  };
  const resolverX = (x: number) => {
    'worklet';
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const error = curva(t, x1, x2) - x;
      if (Math.abs(error) < 1e-6) break;
      const pendiente = derivada(t, x1, x2);
      if (Math.abs(pendiente) < 1e-6) break;
      t -= error / pendiente;
    }
    return Math.min(1, Math.max(0, t));
  };
  return (t: number) => {
    'worklet';
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return curva(resolverX(t), y1, y2);
  };
}

/**
 * Tokens compartidos de movimiento de la casa.
 *
 * Los presupuestos son deliberadamente cortos: feedback táctil casi
 * imperceptible, cambios de estado legibles y transiciones de contenido por
 * debajo de 300 ms. Las animaciones de cámara del mapa y el autoplay del
 * carrusel tienen contratos propios y no se fuerzan a esta escala.
 */
export const MOVIMIENTO = {
  /** Presión de un control: el techo para interacciones de decenas/día. */
  presion: 120,
  /** Cambio de selección puntual (segmentos, halos, carets). */
  seleccion: 150,
  /** Entrada breve de contenido que aparece tras una acción. */
  entrada: 180,
  /** Salida: siempre más corta que la entrada. */
  salida: 120,
  /** Aparición de una superficie flotante (barra, tarjeta de mapa). */
  flotante: 220,
  /** Reacomodo de filas tras una eliminación. */
  reacomodo: 180,
} as const;

/** Curva fuerte de salida para UI que aparece o se asienta. */
export const CURVA_SALIDA = cubicBezier(0.23, 1, 0.32, 1);
/** Curva para elementos que se mueven dentro de la pantalla. */
export const CURVA_ENTRADA_SALIDA = cubicBezier(0.77, 0, 0.175, 1);
