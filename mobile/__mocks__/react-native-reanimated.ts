/**
 * Mock global mínimo de Reanimated para Jest.
 *
 * Reanimated 4 inicializa Worklets al importar el paquete, que no existe en
 * el runtime de Jest. El mock oficial también carga el índice real, así que
 * se usa este sustituto: componentes reales, hooks síncronos y builders de
 * layout sin animación. Los tests pueden seguir declarando mocks locales más
 * pequeños cuando solo necesitan un `View`.
 */
import {
  FlatList,
  Image,
  ScrollView,
  Text,
  View,
} from 'react-native';

class Builder {
  duration() {
    return this;
  }

  delay() {
    return this;
  }

  easing() {
    return this;
  }

  springify() {
    return this;
  }

  damping() {
    return this;
  }

  dampingRatio() {
    return this;
  }

  stiffness() {
    return this;
  }

  overshootClamping() {
    return this;
  }

  withInitialValues() {
    return this;
  }

  reduceMotion() {
    return this;
  }

  build() {
    return () => ({ initialValues: {}, animations: {} });
  }
}

const builder = () => new Builder();
const identidad = (valor: unknown) => valor;

export const FadeIn = builder();
export const FadeInDown = builder();
export const FadeOut = builder();
export const FadeOutDown = builder();
export const LinearTransition = builder();

export const Easing = {
  linear: identidad,
  ease: identidad,
  cubic: identidad,
  inOut: identidad,
  out: identidad,
  bezier: () => identidad,
};

export function useSharedValue<T>(inicial: T) {
  let valor = inicial;
  return {
    get value() {
      return valor;
    },
    set value(nuevo: T) {
      valor = nuevo;
    },
    get: () => valor,
    set: (nuevo: T | ((actual: T) => T)) => {
      valor =
        typeof nuevo === 'function'
          ? (nuevo as (actual: T) => T)(valor)
          : nuevo;
    },
  };
}

export function useAnimatedStyle<T>(estilo: () => T): T {
  return estilo();
}

export const useAnimatedScrollHandler = () => () => undefined;
export const useAnimatedReaction = () => undefined;
export const useReducedMotion = () => true;
export const withTiming = (valor: unknown) => valor;
export const withSpring = (valor: unknown) => valor;
export const cancelAnimation = () => undefined;

const Animated = {
  View,
  Text,
  Image,
  ScrollView,
  FlatList,
  createAnimatedComponent: <T>(componente: T) => componente,
};

export default Animated;
