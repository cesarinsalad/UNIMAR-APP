import { UnauthorizedError } from '../../../shared/errors';
import type { CredencialesUniversitarias, IUniversityAuthService, PerfilUniversitario } from '../domain/ports';

interface MockUsuario {
  email: string;
  password: string;
  cedula: string;
  nombre: string;
  decanatoId: number | null;
  carreraId: number | null;
  pensumCodigo: string | null;
  trimestre: number | null;
  esEgresado: boolean;
  emailFromProfile?: string;
}

const MOCK_USUARIOS: MockUsuario[] = [
  {
    email: 'ana.admin@unimar.edu.ve',
    password: 'unimar123',
    cedula: '20123456',
    nombre: 'Ana Administradora',
    decanatoId: null,
    carreraId: null,
    pensumCodigo: null,
    trimestre: null,
    esEgresado: false,
  },
  {
    email: 'bruno.otra@unimar.edu.ve',
    password: 'unimar123',
    cedula: '21234567',
    nombre: 'Bruno OtraEscuela',
    decanatoId: 3,
    carreraId: 8,
    pensumCodigo: '11-5',
    trimestre: 6,
    esEgresado: false,
  },
  {
    email: 'flavio.rosales@unimar.edu.ve',
    password: 'unimar123',
    cedula: '17420667',
    nombre: 'Flavio Rosales',
    decanatoId: 6,
    carreraId: null,
    pensumCodigo: null,
    trimestre: 2,
    esEgresado: false,
  },
  {
    email: 'cgarcia.5516@unimar.edu.ve',
    password: 'unimar123',
    cedula: '30065516',
    nombre: 'César García',
    decanatoId: 5,
    carreraId: 10,
    pensumCodigo: '17-6',
    trimestre: 12,
    esEgresado: false,
  },
  {
    email: 'elena.egresada@unimar.edu.ve',
    password: 'unimar123',
    cedula: '25123456',
    nombre: 'Elena Egresada',
    decanatoId: 5,
    carreraId: 10,
    pensumCodigo: '17-5',
    trimestre: null,
    esEgresado: true,
  },
  {
    email: 'maria.docente@unimar.edu.ve',
    password: 'unimar123',
    cedula: '19876543',
    nombre: 'María Docente',
    decanatoId: 5,
    carreraId: null,
    pensumCodigo: null,
    trimestre: null,
    esEgresado: false,
  },
  {
    email: 'luis.personal@unimar.edu.ve',
    password: 'unimar123',
    cedula: '18765432',
    nombre: 'Luis Personal',
    decanatoId: null,
    carreraId: null,
    pensumCodigo: null,
    trimestre: null,
    esEgresado: false,
  },
  {
    email: 'sofia.sistema@unimar.edu.ve',
    password: 'unimar123',
    cedula: '11223344',
    nombre: 'Sofía Sistema',
    decanatoId: null,
    carreraId: null,
    pensumCodigo: null,
    trimestre: null,
    esEgresado: false,
  },
];

const LATENCIA_SIMULADA_MS = 400;

/**
 * Implementación mock del puerto IUniversityAuthService.
 * Simula la latencia de red y la respuesta exitosa/fallida de la API de UNIMAR.
 * Será reemplazada por ApiUniversityAuthService sin tocar el dominio.
 */
export class MockUniversityAuthService implements IUniversityAuthService {
  async validateCredentials(
    credenciales: CredencialesUniversitarias,
  ): Promise<PerfilUniversitario> {
    await new Promise((r) => setTimeout(r, LATENCIA_SIMULADA_MS));

    const usuario = MOCK_USUARIOS.find(
      (u) => u.email === credenciales.email && u.password === credenciales.password,
    );

    if (!usuario) {
      throw new UnauthorizedError('Credenciales institucionales inválidas');
    }

    return {
      cedula: usuario.cedula,
      nombre: usuario.nombre,
      decanatoId: usuario.decanatoId,
      carreraId: usuario.carreraId,
      pensumCodigo: usuario.pensumCodigo,
      trimestre: usuario.trimestre,
      esEgresado: usuario.esEgresado,
      email: credenciales.email,
    };
  }
}
