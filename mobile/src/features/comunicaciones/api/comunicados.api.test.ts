import { api } from '@/shared/api/axios';

import { crearComunicado, editarComunicado, publicarComunicado } from './comunicados.api';

jest.mock('@/shared/api/axios', () => ({
  api: {
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

const BASE = {
  titulo: 'Título',
  cuerpo: 'Cuerpo',
  decanatoIds: [5],
  categoria: 'DECANATOS' as const,
};

describe('comunicados.api — contrato de tipo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockApi.post.mockResolvedValue({ data: { id: 'com-1' } });
    mockApi.patch.mockResolvedValue({ data: { id: 'com-1' } });
  });

  it('crear un aviso envía tipo AVISO_DECANATO', async () => {
    await crearComunicado({ ...BASE, tipo: 'AVISO_DECANATO' });

    expect(mockApi.post).toHaveBeenCalledWith('/comunicados', {
      titulo: 'Título',
      cuerpo: 'Cuerpo',
      decanato_ids: [5],
      categoria: 'DECANATOS',
      tipo: 'AVISO_DECANATO',
    });
  });

  it('crear un comunicado sin tipo explícito conserva COMUNICADO', async () => {
    await crearComunicado(BASE);

    expect(mockApi.post).toHaveBeenCalledWith(
      '/comunicados',
      expect.objectContaining({ tipo: 'COMUNICADO' }),
    );
  });

  it('PATCH nunca envía el tipo (inmutable)', async () => {
    await editarComunicado('com-1', { ...BASE, tipo: 'AVISO_DECANATO' });

    expect(mockApi.patch).toHaveBeenCalledWith('/comunicados/com-1', {
      titulo: 'Título',
      cuerpo: 'Cuerpo',
      decanato_ids: [5],
      categoria: 'DECANATOS',
    });
  });

  it('publicar usa el endpoint compartido que discrimina el BFF', async () => {
    await publicarComunicado('com-1');

    expect(mockApi.post).toHaveBeenCalledWith('/comunicados/com-1/publicar', {});
  });
});
