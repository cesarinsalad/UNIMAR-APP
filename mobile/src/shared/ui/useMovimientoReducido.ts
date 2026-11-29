import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Preferencia del sistema para reducir movimiento.
 *
 * El estado vive en una única suscripción a `AccessibilityInfo` compartida
 * por toda la app: cientos de `PressableScale`/botones no deben abrir cada
 * uno su propio listener nativo. A diferencia del hook de la versión
 * instalada de Reanimated, este store sí reacciona en caliente a
 * `reduceMotionChanged`.
 */
let reducido = process.env.NODE_ENV === 'test';
let iniciado = false;
const oyentes = new Set<() => void>();

function emitir(valor: boolean) {
  if (valor === reducido) return;
  reducido = valor;
  for (const oyente of oyentes) oyente();
}

function iniciar() {
  if (iniciado || process.env.NODE_ENV === 'test') return;
  iniciado = true;
  void AccessibilityInfo.isReduceMotionEnabled().then(emitir);
  // Una sola suscripción nativa para toda la vida del proceso: el store es
  // global y no debe depender del montaje de un componente concreto.
  AccessibilityInfo.addEventListener('reduceMotionChanged', emitir);
}

function suscribir(oyente: () => void) {
  iniciar();
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

function leer() {
  return reducido;
}

function leerServidor() {
  return false;
}

export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(suscribir, leer, leerServidor);
}
