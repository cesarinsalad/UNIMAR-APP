const mockCanGoBack = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    canGoBack: () => mockCanGoBack(),
    back: () => mockBack(),
    replace: (href: unknown) => mockReplace(href),
  },
}));

import { volverA } from './navegacion';

describe('volverA', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('vuelve por historial cuando hay una pantalla detrás', () => {
    mockCanGoBack.mockReturnValue(true);

    volverA('/gestion?seccion=comunicados');

    expect(mockBack).toHaveBeenCalledTimes(1);
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('sustituye por el origen cuando la pantalla es raíz del stack', () => {
    mockCanGoBack.mockReturnValue(false);

    volverA('/calendario');

    expect(mockBack).not.toHaveBeenCalled();
    expect(mockReplace).toHaveBeenCalledWith('/calendario');
  });
});
