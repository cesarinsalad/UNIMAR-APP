import { api } from '@/shared/api/axios';

import {
  crearComunicado,
  editarComunicado,
  estadisticasComunicado,
  listarComunicados,
  marcarInteresComunicado,
  publicarComunicado,
  retirarInteresComunicado,
} from './comunicados.api';

jest.mock('@/shared/api/axios', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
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
    mockApi.get.mockResolvedValue({ data: { items: [], total: 0 } });
    mockApi.post.mockResolvedValue({ data: { id: 'com-1' } });
    mockApi.patch.mockResolvedValue({ data: { id: 'com-1' } });
  });

  it('crear un aviso envía tipo AVISO_DECANATO y defaults de segmentación', async () => {
    await crearComunicado({ ...BASE, tipo: 'AVISO_DECANATO' });

    expect(mockApi.post).toHaveBeenCalledWith('/comunicados', {
      titulo: 'Título',
      cuerpo: 'Cuerpo',
      decanato_ids: [5],
      carrera_ids: [],
      pensum_ids: [],
      trimestres: [],
      categoria: 'DECANATOS',
      tipo: 'AVISO_DECANATO',
    });
  });

  it('crear envía carrera_ids, pensum_ids y trimestres en snake_case', async () => {
    await crearComunicado({
      ...BASE,
      carreraIds: [10],
      pensumIds: [16],
      trimestres: ['12', 'EGRESADO'],
    });

    expect(mockApi.post).toHaveBeenCalledWith('/comunicados', {
      titulo: 'Título',
      cuerpo: 'Cuerpo',
      decanato_ids: [5],
      carrera_ids: [10],
      pensum_ids: [16],
      trimestres: ['12', 'EGRESADO'],
      categoria: 'DECANATOS',
      tipo: 'COMUNICADO',
    });
  });

  it('crear un comunicado sin tipo explícito conserva COMUNICADO', async () => {
    await crearComunicado(BASE);

    expect(mockApi.post).toHaveBeenCalledWith(
      '/comunicados',
      expect.objectContaining({ tipo: 'COMUNICADO' }),
    );
  });

  it('PATCH nunca envía el tipo (inmutable) y propaga carrera_ids/pensum_ids/trimestres', async () => {
    await editarComunicado('com-1', {
      ...BASE,
      carreraIds: [10],
      pensumIds: [16],
      trimestres: ['EGRESADO'],
      tipo: 'AVISO_DECANATO',
    });

    expect(mockApi.patch).toHaveBeenCalledWith('/comunicados/com-1', {
      titulo: 'Título',
      cuerpo: 'Cuerpo',
      decanato_ids: [5],
      carrera_ids: [10],
      pensum_ids: [16],
      trimestres: ['EGRESADO'],
      categoria: 'DECANATOS',
    });
  });

  it('listarComunicados envía carrera_id, pensum_id y trimestre como query params', async () => {
    await listarComunicados({
      decanatoId: 5,
      carreraId: 10,
      pensumId: 16,
      trimestre: 'EGRESADO',
      autorId: '11111111-1111-4111-8111-111111111111',
      gestion: true,
      limit: 20,
      offset: 0,
    });

    expect(mockApi.get).toHaveBeenCalledWith('/comunicados', {
      params: expect.objectContaining({
        decanato_id: 5,
        carrera_id: 10,
        pensum_id: 16,
        trimestre: 'EGRESADO',
        autor_id: '11111111-1111-4111-8111-111111111111',
        gestion: 'true',
      }),
    });
  });

  it('publicar usa el endpoint compartido que discrimina el BFF', async () => {
    await publicarComunicado('com-1');

    expect(mockApi.post).toHaveBeenCalledWith('/comunicados/com-1/publicar', {});
  });

  it('marcar interés hace POST al endpoint del comunicado', async () => {
    mockApi.post.mockResolvedValue({ data: undefined });

    await marcarInteresComunicado('com-1');

    expect(mockApi.post).toHaveBeenCalledWith('/comunicados/com-1/interes');
  });

  it('retirar interés hace DELETE al endpoint del comunicado', async () => {
    mockApi.delete.mockResolvedValue({ data: undefined });

    await retirarInteresComunicado('com-1');

    expect(mockApi.delete).toHaveBeenCalledWith('/comunicados/com-1/interes');
  });

  it('estadísticas expone lecturas + interesados + audiencia (solo agregados)', async () => {
    mockApi.get.mockResolvedValue({
      data: { lecturas: 10, interesados: 4, audiencia: 20 },
    });

    await expect(estadisticasComunicado('com-1')).resolves.toEqual({
      lecturas: 10,
      interesados: 4,
      audiencia: 20,
    });
    expect(mockApi.get).toHaveBeenCalledWith('/comunicados/com-1/estadisticas');
  });
});
