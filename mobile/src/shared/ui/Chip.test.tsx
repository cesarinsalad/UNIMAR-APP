import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { Chip } from './Chip';
import { colors } from './theme';

// El chip anima con Reanimated; en Jest basta con que el wrapper renderice.
jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
  };
});

function renderizar(elemento: React.ReactElement): string {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(elemento);
  });
  return JSON.stringify(arbol.toJSON());
}

describe('Chip', () => {
  it('el tono alerta inactivo lleva contorno: no se confunde con texto plano', () => {
    const json = renderizar(<Chip etiqueta="4 h" activa={false} tono="alerta" />);
    expect(json).toContain(colors.alerta.solid);
  });

  it('el tono alerta activo suma el relleno de la familia', () => {
    const json = renderizar(<Chip etiqueta="4 h" activa tono="alerta" />);
    expect(json).toContain(colors.alerta.solid);
    expect(json).toContain(colors.alerta.pill);
    expect(json).toContain(colors.alerta.ink);
  });

  it('el tono de marca conserva la receta tonal sin contorno', () => {
    const json = renderizar(<Chip etiqueta="Todos" activa={false} />);
    expect(json).not.toContain(colors.alerta.solid);
    expect(json).toContain(colors.bg.surface);
  });
});
