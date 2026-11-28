/**
 * API pública del componente Identidad (frontera DSBC).
 *
 * En el monolito modular, ningún módulo importa las internas de otro: solo lo
 * que se re-exporta aquí es consumible desde fuera. Esto mantiene las
 * dependencias acíclicas y hace que el componente sea intercambiable
 * (regla de dependencia de Clean Architecture).
 */
export { AuthService } from './application/authService';
export type { LoginOpciones, LoginResult } from './application/authService';
export { esRolWeb, validarPerfilesAsignacion } from './domain/administracion';
export { ListarDecanatos } from './application/listarDecanatos';
export { ListarCarreras } from './application/listarCarreras';
export { ListarPensums } from './application/listarPensums';
export { ObtenerPreferencias } from './application/obtenerPreferencias';
export { ActualizarPreferencias } from './application/actualizarPreferencias';
export { ListarUsuariosAdmin } from './application/listarUsuariosAdmin';
export { ObtenerResumenRoles } from './application/obtenerResumenRoles';
export { CrearUsuarioAdmin } from './application/crearUsuarioAdmin';
export { ActualizarUsuarioAdmin } from './application/actualizarUsuarioAdmin';
export type { Carrera } from './domain/carrera';
export type { Pensum } from './domain/pensum';
export type {
  ActualizarUsuarioAdminInput,
  CrearUsuarioAdminInput,
  FiltroUsuariosAdmin,
  IPreferenciasRepository,
  ListaUsuariosAdmin,
  PerfilAsignacionInput,
  PerfilUsuario,
  PreferenciasUsuario,
  ResumenRol,
  ResumenRolesAdmin,
  UsuarioAdmin,
} from './domain/ports';
export { MockUniversityAuthService } from './infrastructure/mockUniversityAuthService';
export { PostgresUsuarioRepository } from './infrastructure/postgresUsuarioRepository';
export { PostgresDecanatoRepository } from './infrastructure/postgresDecanatoRepository';
export { PostgresCarreraRepository } from './infrastructure/postgresCarreraRepository';
export { PostgresPensumRepository } from './infrastructure/postgresPensumRepository';
export { authRouter } from './http/authRoutes';
export { decanatosRouter } from './http/decanatosRoutes';
export { carrerasRouter } from './http/carrerasRoutes';
export { pensumsRouter } from './http/pensumsRoutes';
export { preferenciasRouter } from './http/preferenciasRoutes';
export { adminUsuariosRouter } from './http/adminUsuariosRoutes';