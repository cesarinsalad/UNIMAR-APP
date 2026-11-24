import { Linking } from 'react-native';

import { abrirEnlace } from './enlaces';

describe('abrirEnlace', () => {
  const openURL = jest.spyOn(Linking, 'openURL');

  afterEach(() => {
    openURL.mockReset();
  });

  it('abre la URL en la app del sistema', async () => {
    openURL.mockResolvedValueOnce(undefined);

    await expect(abrirEnlace('https://www.unimar.edu.ve')).resolves.toBe(true);
    expect(openURL).toHaveBeenCalledWith('https://www.unimar.edu.ve');
  });

  it('devuelve false si el sistema no puede abrir la URL', async () => {
    openURL.mockRejectedValueOnce(new Error('sin aplicación'));

    await expect(abrirEnlace('mailto:control.estudios@unimar.edu.ve')).resolves.toBe(
      false,
    );
  });
});
