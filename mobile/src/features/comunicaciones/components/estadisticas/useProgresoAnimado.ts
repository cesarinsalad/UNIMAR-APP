import { useEffect, useState } from 'react';

function easeOutCubic(progreso: number): number {
  return 1 - Math.pow(1 - progreso, 3);
}

/**
 * Progreso animado 0 → 1 con easing, calculado con requestAnimationFrame.
 *
 * Se usa para anillos/contadores sin envolver elementos de `react-native-svg`
 * con `Animated.createAnimatedComponent`: en web esa combinación inyecta
 * `collapsable` en el DOM y React lo rechaza. Con `animar=false` devuelve 1
 * desde el primer render (reduce-motion y tests).
 */
export function useProgresoAnimado({
  animar = true,
  duracion = 900,
  retraso = 0,
}: { animar?: boolean; duracion?: number; retraso?: number } = {}): number {
  const [progreso, setProgreso] = useState(animar ? 0 : 1);

  useEffect(() => {
    if (!animar) {
      setProgreso(1);
      return;
    }

    let cancelado = false;
    let frame = 0;
    let inicio: number | null = null;

    const temporizador = setTimeout(() => {
      const paso = (marca: number) => {
        if (cancelado) return;
        if (inicio === null) inicio = marca;
        const avance = Math.min(1, (marca - inicio) / duracion);
        setProgreso(easeOutCubic(avance));
        if (avance < 1) frame = requestAnimationFrame(paso);
      };
      frame = requestAnimationFrame(paso);
    }, retraso);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [animar, duracion, retraso]);

  return progreso;
}
