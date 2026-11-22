import { api } from '@/shared/api/axios';
import {
  confirmarAlerta,
  crearAlerta,
  editarAlerta,
  listarAlertasActivas,
  listarAlertasHistorial,
  resolverAlerta,
} from './alertas.api';

jest.mock('@/shared/api/axios', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('alertas.api — contrato HTTP', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('listarAlertasActivas consulta GET /alertas/activas', async () => {
    mockApi.get.mockResolvedValue({ data: [] });
    await listarAlertasActivas();
    expect(mockApi.get).toHaveBeenCalledWith('/alertas/activas');
  });

  it('confirmarAlerta envia POST /alertas/:id/confirmar', async () => {
    mockApi.post.mockResolvedValue({ data: { confirmada: true } });
    await expect(confirmarAlerta('al-1')).resolves.toEqual({ confirmada: true });
    expect(mockApi.post).toHaveBeenCalledWith('/alertas/al-1/confirmar');
  });

  it('listarAlertasHistorial consulta GET /alertas con limit y offset', async () => {
    mockApi.get.mockResolvedValue({
      data: { items: [], total: 0, audienciaTotal: 50 },
    });
    await listarAlertasHistorial({ limit: 20, offset: 0 });
    expect(mockApi.get).toHaveBeenCalledWith('/alertas', {
      params: { limit: 20, offset: 0 },
    });
  });

  it('crearAlerta serializa expira_at en snake_case', async () => {
    mockApi.post.mockResolvedValue({ data: { id: 'al-nueva' } });
    await crearAlerta({
      titulo: 'Corte eléctrico',
      mensaje: 'Sin energía eléctrica en toda la sede.',
      expiraAt: '2026-11-22T22:00:00.000Z',
    });

    expect(mockApi.post).toHaveBeenCalledWith('/alertas', {
      titulo: 'Corte eléctrico',
      mensaje: 'Sin energía eléctrica en toda la sede.',
      expira_at: '2026-11-22T22:00:00.000Z',
    });
  });

  it('editarAlerta omite campos undefined y traduce expiraAt → expira_at', async () => {
    mockApi.patch.mockResolvedValue({ data: { id: 'al-1' } });
    await editarAlerta('al-1', { titulo: 'Título actualizado' });
    expect(mockApi.patch).toHaveBeenCalledWith('/alertas/al-1', {
      titulo: 'Título actualizado',
    });

    await editarAlerta('al-1', { expiraAt: '2026-11-23T12:00:00.000Z' });
    expect(mockApi.patch).toHaveBeenCalledWith('/alertas/al-1', {
      expira_at: '2026-11-23T12:00:00.000Z',
    });
  });

  it('resolverAlerta envía POST /alertas/:id/resolver', async () => {
    mockApi.post.mockResolvedValue({ data: { id: 'al-1', estado: 'RESUELTA' } });
    await resolverAlerta('al-1');
    expect(mockApi.post).toHaveBeenCalledWith('/alertas/al-1/resolver');
  });
});
