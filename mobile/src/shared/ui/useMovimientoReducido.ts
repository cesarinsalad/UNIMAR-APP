import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Preferencia del sistema para reducir movimiento. Las animaciones
 * decorativas (anillos, barras, brillos) se omiten cuando está activa;
 * los valores finales se muestran de inmediato.
 */
export function useMovimientoReducido(): boolean {
  const [reducido, setReducido] = useState(false);

  useEffect(() => {
    let activo = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((valor) => {
      if (activo) setReducido(valor);
    });
    const suscripcion = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (valor) => setReducido(valor),
    );

    return () => {
      activo = false;
      suscripcion.remove();
    };
  }, []);

  return reducido;
}
