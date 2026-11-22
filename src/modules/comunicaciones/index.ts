/**
 * API pública del componente Comunicaciones.
 *
 * En el monolito modular, ningún módulo importa las internas de otro: solo lo
 * que se expone aquí es consumible desde fuera. Este componente agrupa:
 * - Comunicados (CRUD + ciclo de vida con revisión)
 * - Audiencias normalizadas (pivot `comunicado_audiencias`)
 * - Adjuntos (Supabase Storage + URLs firmadas)
 * - Lecturas (bandeja de confirmación de lectura)
 * - Job de caducidad: archiva los PUBLICADO vencidos (nunca los borra).
 *
 * `createComunicacionesModule` compone los casos de uso y devuelve el `Router`
 * para `/api/v1` (que a su vez monta los subrouters de comunicados
 * (`/comunicados`) y adjuntos (`/adjuntos`)) junto con el job de caducidad.
 * Es la raíz de composición del módulo (regla de dependencia de Clean
 * Architecture); el job se inicia/detiene en el composition root del servidor.
 */
import { Router } from 'express';
import type { UnitOfWork } from '../../shared/kernel/unitOfWork';
import type { IJwtService } from '../../shared/security/jwt';
import type { EventBus } from '../../shared/kernel/eventos';
import { CrearComunicado } from './application/crearComunicado';
import { EditarComunicado } from './application/editarComunicado';
import { ListarComunicados } from './application/listarComunicados';
import { ConteosComunicados } from './application/conteosComunicados';
import { ObtenerComunicado } from './application/obtenerComunicado';
import { SolicitarRevision } from './application/solicitarRevision';
import { AprobarComunicado } from './application/aprobarComunicado';
import { RechazarComunicado } from './application/rechazarComunicado';
import { PublicarComunicado } from './application/publicarComunicado';
import { ArchivarComunicado } from './application/archivarComunicado';
import { DesarchivarComunicado } from './application/desarchivarComunicado';
import { EliminarComunicado } from './application/eliminarComunicado';
import { EstadisticasComunicado } from './application/estadisticasComunicado';
import { MarcarInteresComunicado } from './application/marcarInteresComunicado';
import { RetirarInteresComunicado } from './application/retirarInteresComunicado';
import { AsignarPortada } from './application/asignarPortada';
import { UrlPortada } from './application/urlPortada';
import { ArchivarComunicadosVencidosJob } from './application/archivarComunicadosVencidosJob';
import { SolicitarUrlCarga } from './application/solicitarUrlCarga';
import { RegistrarAdjunto } from './application/registrarAdjunto';
import { ListarAdjuntos } from './application/listarAdjuntos';
import { UrlDescargaAdjunto } from './application/urlDescargaAdjunto';
import { EliminarAdjunto } from './application/eliminarAdjunto';
import { CrearAlerta } from './application/crearAlerta';
import { ListarAlertasActivas } from './application/listarAlertasActivas';
import { ListarAlertasHistorial } from './application/listarAlertasHistorial';
import { EditarAlerta } from './application/editarAlerta';
import { ResolverAlerta } from './application/resolverAlerta';
import { ConfirmarAlerta } from './application/confirmarAlerta';
import { PostgresComunicadoRepository } from './infrastructure/postgresComunicadoRepository';
import { PostgresAdjuntoRepository } from './infrastructure/postgresAdjuntoRepository';
import { PostgresAlertaRepository } from './infrastructure/postgresAlertaRepository';
import { SupabaseStorageService } from './infrastructure/supabaseStorageService';
import { comunicadosRoutes } from './http/comunicadosRoutes';
import { adjuntosRouter } from './http/adjuntosRoutes';
import { alertasRoutes } from './http/alertasRoutes';
import { BUCKET_ADJUNTOS } from './domain/adjunto';
import type { IStorageService } from './domain/ports';

export interface ComunicacionesModuleDeps {
  uow: UnitOfWork;
  jwtService: IJwtService;
  storageService: IStorageService;
  /**
   * Bus opcional. Si se inyecta, los casos de uso `AprobarComunicado`,
   * `PublicarComunicado` y `RechazarComunicado` emiten eventos durante el tx
   * y ejecutan los jobs de push post-COMMIT. Sin bus: comportamiento idéntico
   * al del Paso 2 (los tests existentes siguen pasando).
   */
  eventos?: EventBus;
}

export interface ComunicacionesModule {
  router: Router;
  archivarVencidosJob: ArchivarComunicadosVencidosJob;
}

export function createComunicacionesModule(deps: ComunicacionesModuleDeps): ComunicacionesModule {
  const comunicadoRepo = new PostgresComunicadoRepository();
  const adjuntoRepo = new PostgresAdjuntoRepository();
  const alertaRepo = new PostgresAlertaRepository();

  const crear = new CrearComunicado(comunicadoRepo, deps.uow);
  const editar = new EditarComunicado(comunicadoRepo, deps.uow);
  const listar = new ListarComunicados(comunicadoRepo, deps.uow);
  const conteos = new ConteosComunicados(comunicadoRepo, deps.uow);
  const obtener = new ObtenerComunicado(comunicadoRepo, deps.uow);
  const solicitarRevision = new SolicitarRevision(comunicadoRepo, deps.uow);
  const aprobar = new AprobarComunicado(comunicadoRepo, deps.uow, deps.eventos);
  const rechazar = new RechazarComunicado(comunicadoRepo, deps.uow, deps.eventos);
  const publicar = new PublicarComunicado(comunicadoRepo, deps.uow, deps.eventos);
  const archivar = new ArchivarComunicado(comunicadoRepo, deps.uow);
  const desarchivar = new DesarchivarComunicado(comunicadoRepo, deps.uow);
  const eliminar = new EliminarComunicado(comunicadoRepo, deps.uow);
  const estadisticas = new EstadisticasComunicado(comunicadoRepo, deps.uow);
  const marcarInteres = new MarcarInteresComunicado(comunicadoRepo, deps.uow);
  const retirarInteres = new RetirarInteresComunicado(comunicadoRepo, deps.uow);
  const asignarPortada = new AsignarPortada(
    comunicadoRepo,
    adjuntoRepo,
    deps.uow,
    deps.storageService,
  );
  const urlPortada = new UrlPortada(comunicadoRepo, deps.storageService, deps.uow);

  const solicitarUrlCarga = new SolicitarUrlCarga(comunicadoRepo, deps.storageService, deps.uow);
  const registrarAdjunto = new RegistrarAdjunto(
    comunicadoRepo,
    adjuntoRepo,
    deps.storageService,
    deps.uow,
  );
  const listarAdjuntos = new ListarAdjuntos(comunicadoRepo, adjuntoRepo, deps.uow);
  const urlDescargaAdjunto = new UrlDescargaAdjunto(adjuntoRepo, deps.storageService, deps.uow);
  const eliminarAdjunto = new EliminarAdjunto(
    comunicadoRepo,
    adjuntoRepo,
    deps.storageService,
    deps.uow,
  );

  const crearAlerta = new CrearAlerta(alertaRepo, deps.uow, deps.eventos);
  const listarAlertasActivas = new ListarAlertasActivas(alertaRepo, deps.uow);
  const listarAlertasHistorial = new ListarAlertasHistorial(alertaRepo, deps.uow);
  const editarAlerta = new EditarAlerta(alertaRepo, deps.uow);
  const resolverAlerta = new ResolverAlerta(alertaRepo, deps.uow);
  const confirmarAlerta = new ConfirmarAlerta(alertaRepo, deps.uow);

  const router = Router();
  router.use(
    '/comunicados',
    comunicadosRoutes({
      jwtService: deps.jwtService,
      crear,
      editar,
      listar,
      conteos,
      obtener,
      solicitarRevision,
      aprobar,
      rechazar,
      publicar,
      archivar,
      desarchivar,
      eliminar,
      estadisticas,
      marcarInteres,
      retirarInteres,
      asignarPortada,
      urlPortada,
    }),
  );
  router.use(
    '/alertas',
    alertasRoutes({
      jwtService: deps.jwtService,
      crear: crearAlerta,
      listarActivas: listarAlertasActivas,
      listarHistorial: listarAlertasHistorial,
      editar: editarAlerta,
      resolver: resolverAlerta,
      confirmar: confirmarAlerta,
    }),
  );
  router.use(
    '/',
    adjuntosRouter({
      jwtService: deps.jwtService,
      solicitarUrlCarga,
      registrarAdjunto,
      listarAdjuntos,
      urlDescargaAdjunto,
      eliminarAdjunto,
    }),
  );

  const archivarVencidosJob = new ArchivarComunicadosVencidosJob(
    comunicadoRepo,
    deps.uow,
  );

  return { router, archivarVencidosJob };
}

export { SupabaseStorageService, BUCKET_ADJUNTOS };
export type { IStorageService };
