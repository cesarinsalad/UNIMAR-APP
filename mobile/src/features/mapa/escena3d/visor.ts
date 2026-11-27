import type { ComandoMapa3D, EventoMapa3D } from './constantes';
import { montarMapa3D, type ControladorMapa3D } from './escena';

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (msg: string) => void };
    __UNIMAR_MAPA__?: {
      comando: (cmd: ComandoMapa3D) => void;
    };
  }
}

function enviarEvento(ev: EventoMapa3D) {
  window.ReactNativeWebView?.postMessage(JSON.stringify(ev));
}

function arrancar() {
  const raiz = document.getElementById('app');
  if (!raiz) return;
  const ctrl: ControladorMapa3D = montarMapa3D(raiz, {
    onSelect: (id) => enviarEvento({ type: 'select', id }),
    onCamera: (info) => enviarEvento(info),
  });
  window.__UNIMAR_MAPA__ = {
    comando: (cmd) => ctrl.ejecutar(cmd),
  };
  enviarEvento({ type: 'ready' });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', arrancar);
} else {
  arrancar();
}
