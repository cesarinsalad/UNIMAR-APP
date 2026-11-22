import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/**
 * Atajos de teclado de la consola (solo web; en móvil no hay teclado físico).
 * - `/` enfoca la búsqueda.
 * - `n` abre el formulario de nuevo usuario.
 *
 * Se ignoran cuando el foco está en un campo para no robar la escritura.
 * Los callbacks viven en un ref: el listener se registra una sola vez.
 */
export function useAtajosAdmin({
  onBuscar,
  onNuevo,
}: {
  onBuscar: () => void;
  onNuevo: () => void;
}) {
  const acciones = useRef({ onBuscar, onNuevo });
  acciones.current = { onBuscar, onNuevo };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;

    function alTeclear(evento: KeyboardEvent) {
      if (evento.defaultPrevented) return;
      if (evento.metaKey || evento.ctrlKey || evento.altKey) return;

      const objetivo = evento.target as HTMLElement | null;
      const enCampo = Boolean(
        objetivo &&
          (objetivo.tagName === 'INPUT' ||
            objetivo.tagName === 'TEXTAREA' ||
            objetivo.tagName === 'SELECT' ||
            objetivo.isContentEditable),
      );
      if (enCampo) return;

      if (evento.key === '/') {
        evento.preventDefault();
        acciones.current.onBuscar();
      } else if (evento.key.toLowerCase() === 'n') {
        evento.preventDefault();
        acciones.current.onNuevo();
      }
    }

    document.addEventListener('keydown', alTeclear);
    return () => document.removeEventListener('keydown', alTeclear);
  }, []);
}
