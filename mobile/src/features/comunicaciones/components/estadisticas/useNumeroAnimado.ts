import { useEffect, useState } from 'react';

function easeOutCubic(progreso: number): number {
  return 1 - Math.pow(1 - progreso, 3);
}

/**
 * Valor numérico que hace count-up hasta `valor`. Se usa para el porcentaje
 * central de los anillos. Con `animar=false` devuelve el valor final desde el
 * primer render (reduce-motion y tests).
 */
export function useNumeroAnimado(
  valor: number,
  {
    animar = true,
    duracion = 900,
    retraso = 0,
  }: { animar?: boolean; duracion?: number; retraso?: number } = {},
): number {
  const [actual, setActual] = useState(animar ? 0 : valor);

  useEffect(() => {
    if (!animar) {
      setActual(valor);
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
        setActual(valor * easeOutCubic(avance));
        if (avance < 1) frame = requestAnimationFrame(paso);
      };
      frame = requestAnimationFrame(paso);
    }, retraso);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [valor, animar, duracion, retraso]);

  return actual;
}
