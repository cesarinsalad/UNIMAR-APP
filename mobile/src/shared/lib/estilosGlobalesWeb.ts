import { useEffect } from 'react';
import { Platform } from 'react-native';

const ID_ESTILO = 'unimar-foco-visible';

/**
 * Estilos globales de web que React Native Web no puede expresar por
 * componente. Hoy: el anillo de foco de teclado.
 *
 * `:focus-visible` aparece al navegar con Tab y no al hacer clic, que es lo
 * que la decisión original de `sinAnilloNativo` quería evitar. El `!important`
 * es necesario porque los inputs declaran `outline-width: 0` en línea.
 *
 * Los campos de texto (`input`, `textarea`, `select`) quedan fuera: el ring
 * nativo es cuadrado y no sigue el radio del contenedor; `TextField` ya
 * comunica el foco con su borde azul redondeado (`filaFocus`). Así el teclado
 * conserva el anillo en botones, chips, enlaces y demás controles.
 *
 * Se inyecta en runtime (no en `+html.tsx`) porque la web se exporta como SPA
 * (`web.output: "single"`), donde Expo Router no procesa ese archivo.
 */
export function useEstilosGlobalesWeb() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (document.getElementById(ID_ESTILO)) return;

    const estilo = document.createElement('style');
    estilo.id = ID_ESTILO;
    estilo.textContent = `
      :focus-visible:not(input):not(textarea):not(select) {
        outline: 2px solid #0D4D98 !important;
        outline-offset: 2px !important;
      }
    `;
    document.head.appendChild(estilo);
  }, []);
}
