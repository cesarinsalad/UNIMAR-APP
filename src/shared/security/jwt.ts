import jwt, { type SignOptions } from 'jsonwebtoken';
import { UnauthorizedError } from '../errors';

/**
 * Claims que viajan en el JWT propio del BFF y que las políticas RLS leen
 * desde auth.jwt() (request.jwt.claims). sub es el UUID de usuarios.id.
 */
export interface Claims extends Record<string, unknown> {
  sub: string;
  perfil_id?: string;
  role: string;
  decanato_id: number | null;
  carrera_id?: number | null;
  pensum_id?: number | null;
  trimestre?: number | null;
  es_egresado?: boolean;
  nombre: string;
}

export interface IJwtService {
  sign(claims: Claims): string;
  verify(token: string): Claims;
}

const ISSUER = 'unimarapp-bff';

export class JwtService implements IJwtService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  sign(claims: Claims): string {
    const options: SignOptions = {
      expiresIn: this.expiresIn as SignOptions['expiresIn'],
      issuer: ISSUER,
    };
    return jwt.sign(
      {
        sub: claims.sub,
        ...(claims.perfil_id ? { perfil_id: claims.perfil_id } : {}),
        role: claims.role,
        decanato_id: claims.decanato_id,
        carrera_id: claims.carrera_id ?? null,
        pensum_id: claims.pensum_id ?? null,
        trimestre: claims.trimestre ?? null,
        es_egresado: claims.es_egresado ?? false,
        nombre: claims.nombre,
      },
      this.secret,
      options,
    );
  }

  verify(token: string): Claims {
    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, this.secret, { issuer: ISSUER }) as jwt.JwtPayload;
    } catch {
      throw new UnauthorizedError('Token inválido o expirado');
    }

    if (typeof decoded === 'string' || !decoded.sub || typeof decoded.role !== 'string') {
      throw new UnauthorizedError('Token inválido');
    }

    return {
      sub: String(decoded.sub),
      ...(typeof decoded.perfil_id === 'string' ? { perfil_id: decoded.perfil_id } : {}),
      role: decoded.role,
      decanato_id: typeof decoded.decanato_id === 'number' ? decoded.decanato_id : null,
      carrera_id: typeof decoded.carrera_id === 'number' ? decoded.carrera_id : null,
      pensum_id: typeof decoded.pensum_id === 'number' ? decoded.pensum_id : null,
      trimestre: typeof decoded.trimestre === 'number' ? decoded.trimestre : null,
      es_egresado: typeof decoded.es_egresado === 'boolean' ? decoded.es_egresado : false,
      nombre: typeof decoded.nombre === 'string' ? decoded.nombre : '',
    };
  }
}
