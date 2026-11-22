import { NotFoundError, UnauthorizedError } from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims, IJwtService } from '../../../shared/security/jwt';
import { esRolWeb } from '../domain/administracion';
import type {
  CredencialesUniversitarias,
  IUniversityAuthService,
  IUsuarioRepository,
  PerfilUsuario,
  Usuario,
} from '../domain/ports';

export interface LoginOpciones {
  perfilId?: string;
  soloWeb?: boolean;
}

export interface LoginResult {
  token: string;
  usuario: {
    id: string;
    cedula: string;
    nombre: string;
    rol: string;
    perfil_id: string;
    decanato_id: number | null;
    carrera_id: number | null;
    trimestre: number | null;
    es_egresado: boolean;
  };
  perfiles: PerfilUsuario[];
}

function seleccionarPerfilActivo(
  perfiles: readonly PerfilUsuario[],
  opciones?: LoginOpciones,
): PerfilUsuario {
  if (opciones?.perfilId) {
    const solicitado = perfiles.find((p) => p.id === opciones.perfilId);
    if (solicitado && (!opciones.soloWeb || esRolWeb(solicitado.rol))) {
      return solicitado;
    }
  }
  if (opciones?.soloWeb) {
    const principalWeb = perfiles.find((p) => p.esPrincipal && esRolWeb(p.rol));
    if (principalWeb) return principalWeb;
    const primeroWeb = perfiles.find((p) => esRolWeb(p.rol));
    if (primeroWeb) return primeroWeb;
  }
  return perfiles.find((p) => p.esPrincipal) ?? perfiles[0]!;
}

/**
 * Caso de uso: autenticar credenciales institucionales, listar perfiles
 * propios y alternar el perfil activo emitiendo un nuevo JWT.
 */
export class AuthService {
  constructor(
    private readonly universityAuth: IUniversityAuthService,
    private readonly usuarios: IUsuarioRepository,
    private readonly jwt: IJwtService,
    private readonly uow: UnitOfWork,
  ) {}

  private construirResultado(usuario: Usuario, activo: PerfilUsuario): LoginResult {
    const token = this.jwt.sign({
      sub: usuario.id,
      perfil_id: activo.id,
      role: activo.rol,
      decanato_id: activo.decanatoId,
      carrera_id: activo.carreraId,
      trimestre: activo.trimestre,
      es_egresado: activo.esEgresado,
      nombre: usuario.nombre,
    });

    return {
      token,
      usuario: {
        id: usuario.id,
        cedula: usuario.cedula,
        nombre: usuario.nombre,
        rol: activo.rol,
        perfil_id: activo.id,
        decanato_id: activo.decanatoId,
        carrera_id: activo.carreraId,
        trimestre: activo.trimestre,
        es_egresado: activo.esEgresado,
      },
      perfiles: usuario.perfiles,
    };
  }

  async login(
    credenciales: CredencialesUniversitarias,
    opciones?: LoginOpciones,
  ): Promise<LoginResult> {
    const perfil = await this.universityAuth.validateCredentials(credenciales);

    const usuario = await this.uow.run(async (tx) =>
      this.usuarios.upsertDesdePerfil(tx, perfil),
    );

    const activo = seleccionarPerfilActivo(usuario.perfiles, opciones);
    return this.construirResultado(usuario, activo);
  }

  async listarPerfiles(claims: Claims): Promise<PerfilUsuario[]> {
    const perfiles = await this.uow.runAs(claims, (tx) =>
      this.usuarios.listarPerfilesUsuario(tx, claims.sub),
    );
    if (perfiles.length === 0) {
      throw new UnauthorizedError('Sesión inválida: el usuario del token ya no existe');
    }
    return perfiles;
  }

  async cambiarPerfil(claims: Claims, perfilId: string): Promise<LoginResult> {
    const usuario = await this.uow.runAs(claims, (tx) =>
      this.usuarios.obtenerUsuarioConPerfiles(tx, claims.sub),
    );
    if (!usuario) {
      throw new UnauthorizedError('Sesión inválida: el usuario del token ya no existe');
    }
    const destino = usuario.perfiles.find((p) => p.id === perfilId);
    if (!destino) {
      throw new NotFoundError('Perfil no encontrado para este usuario');
    }
    return this.construirResultado(usuario, destino);
  }
}
