import { Image, StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { ImagenPortada } from './ImagenPortada';

jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return { __esModule: true, default: { View } };
});

jest.mock('@/shared/ui/useMovimientoReducido', () => ({
  useMovimientoReducido: () => false,
}));

function montar(): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <ImagenPortada url="https://cdn.unimar.edu.ve/portada.jpg" />,
    );
  });
  return arbol;
}

describe('ImagenPortada', () => {
  it('conserva el skeleton hasta que la imagen termina de decodificar', () => {
    const arbol = montar();

    const esqueleto = (nodo: { type: unknown; props: { testID?: string } }) =>
      typeof nodo.type === 'string' && nodo.props.testID === 'portada-skeleton';

    expect(arbol.root.findAll(esqueleto)).toHaveLength(1);

    act(() => {
      arbol.root.findByType(Image).props.onLoad();
    });

    expect(arbol.root.findAll(esqueleto)).toHaveLength(0);
    const imagen = arbol.root.find(
      (nodo) =>
        StyleSheet.flatten(nodo.props.style)?.opacity === 1 &&
        nodo.props.children !== undefined,
    );
    expect(imagen).toBeDefined();
  });
});
