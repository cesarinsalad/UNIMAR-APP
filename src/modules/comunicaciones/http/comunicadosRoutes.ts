import { Router, type Request } from 'express';
import { BadRequestError } from '../../../shared/errors';
import { asyncHandler, authorize, authenticate, parseBody } from '../../../shared/http/middlewares';
import type { AuthRequest } from '../../../shared/http/middlewares';
import type { IJwtService } from '../../../shared/security/jwt';
import type { CrearComunicado } from '../application/crearComunicado';
import type { EditarComunicado } from '../application/editarComunicado';
import type { ListarComunicados } from '../application/listarComunicados';
import type { ConteosComunicados } from '../application/conteosComunicados';
import type { ObtenerComunicado } from '../application/obtenerComunicado';
import type { SolicitarRevision } from '../application/solicitarRevision';
import type { AprobarComunicado } from '../application/aprobarComunicado';
import type { RechazarComunicado } from '../application/rechazarComunicado';
import type { PublicarComunicado } from '../application/publicarComunicado';
import type { ArchivarComunicado } from '../application/archivarComunicado';
import type { DesarchivarComunicado } from '../application/desarchivarComunicado';
import type { EliminarComunicado } from '../application/eliminarComunicado';
import type { EstadisticasComunicado } from '../application/estadisticasComunicado';
import type { MarcarInteresComunicado } from '../application/marcarInteresComunicado';
import type { RetirarInteresComunicado } from '../application/retirarInteresComunicado';
import type { AsignarPortada } from '../application/asignarPortada';
import type { UrlPortada } from '../application/urlPortada';
import {
  aprobarComunicadoSchema,
  asignarPortadaSchema,
  crearComunicadoSchema,
  editarComunicadoSchema,
  listarComunicadosQuerySchema,
  publicarComunicadoSchema,
  rechazarComunicadoSchema,
  uuidParamSchema,
} from './schemas';

// Capa HTTP del componente Comunicaciones (endpoints de comunicados).
// Las rutas solo "traducen" requests a llamadas de los casos de uso: validan el
// body/query con Zod en el borde (fail-fast), aplican RBAC (authenticate +
// authorize) y devuelven la respuesta en el envoltorio estándar { data }.
// Sin lógica de negocio aquí; la visibilidad de datos la decide RLS en la DB.


export interface ComunicadosRoutesDeps {
  jwtService: IJwtService;
  crear: CrearComunicado;
  editar: EditarComunicado;
  listar: ListarComunicados;
  conteos: ConteosComunicados;
  obtener: ObtenerComunicado;
  solicitarRevision: SolicitarRevision;
  aprobar: AprobarComunicado;
  rechazar: RechazarComunicado;
  publicar: PublicarComunicado;
  archivar: ArchivarComunicado;
  desarchivar: DesarchivarComunicado;
  eliminar: EliminarComunicado;
  estadisticas: EstadisticasComunicado;
  marcarInteres: MarcarInteresComunicado;
  retirarInteres: RetirarInteresComunicado;
  asignarPortada: AsignarPortada;
  urlPortada: UrlPortada;
}

function getParamId(raw: string | string[] | undefined): string | undefined {
  if (Array.isArray(raw)) return raw[0];
  return raw;
}

function parseId(raw: string | undefined): string {
  const result = uuidParamSchema.safeParse(raw);
  if (!result.success) {
    throw new BadRequestError('ID de comunicado inválido');
  }
  return result.data;
}

function requireAuth(req: Request): AuthRequest['auth'] {
  return (req as AuthRequest).auth;
}

export function comunicadosRoutes(deps: ComunicadosRoutesDeps): Router {
  const router = Router();

  router.use(authenticate(deps.jwtService));

  router.post(
    '/',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const body = parseBody(crearComunicadoSchema, req.body);
      const result = await deps.crear.ejecutar(requireAuth(req)!, {
        titulo: body.titulo,
        cuerpo: body.cuerpo,
        decanatoIds: body.decanato_ids,
        carreraIds: body.carrera_ids,
        pensumIds: body.pensum_ids,
        trimestres: body.trimestres,
        programadoPara: body.programado_para,
        expiraAt: body.expira_at,
        categoria: body.categoria,
        tipo: body.tipo,
      });
      res.status(201).json({ data: result });
    }),
  );

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const query = parseBody(listarComunicadosQuerySchema, req.query);
      const result = await deps.listar.ejecutar(requireAuth(req)!, {
        estado: query.estado,
        categoria: query.categoria,
        q: query.q,
        decanatoId: query.decanato_id,
        carreraId: query.carrera_id,
        pensumId: query.pensum_id,
        trimestre: query.trimestre,
        autorId: query.autor_id,
        gestion: query.gestion,
        limit: query.limit,
        offset: query.offset,
      });
      // Wire: { items, total } — el total viene del count bajo las mismas
      // claims (RLS), así el cliente paginaria con "N de M".
      res.json({ data: result });
    }),
  );

  // Reporte de conteos por estado para el Panel de staff. Va ANTES de '/:id'
  // (si después, el param router capturaría "conteos" como uuid y daría 400).
  router.get(
    '/conteos',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const result = await deps.conteos.ejecutar(requireAuth(req)!);
      res.json({ data: result });
    }),
  );

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.obtener.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  router.patch(
    '/:id',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const body = parseBody(editarComunicadoSchema, req.body);
      const result = await deps.editar.ejecutar(requireAuth(req)!, id, {
        titulo: body.titulo,
        cuerpo: body.cuerpo,
        decanatoIds: body.decanato_ids,
        carreraIds: body.carrera_ids,
        pensumIds: body.pensum_ids,
        trimestres: body.trimestres,
        programadoPara: body.programado_para,
        expiraAt: body.expira_at,
        categoria: body.categoria,
      });
      res.json({ data: result });
    }),
  );

  // Borrado lógico: autor o ADMIN (el caso de uso afina sobre el rol).
  // 204 sin cuerpo: la entidad deja de existir para la app.
  router.delete(
    '/:id',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      await deps.eliminar.ejecutar(requireAuth(req)!, id);
      res.status(204).send();
    }),
  );

  router.post(
    '/:id/solicitar-revision',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.solicitarRevision.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  router.post(
    '/:id/aprobar',
    authorize('ADMIN'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const body = parseBody(aprobarComunicadoSchema, req.body);
      const result = await deps.aprobar.ejecutar(requireAuth(req)!, id, {
        programadoPara: body.programado_para,
        expiraAt: body.expira_at,
      });
      res.json({ data: result });
    }),
  );

  router.post(
    '/:id/rechazar',
    authorize('ADMIN'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const body = parseBody(rechazarComunicadoSchema, req.body);
      const result = await deps.rechazar.ejecutar(requireAuth(req)!, id, { motivo: body.motivo });
      res.json({ data: result });
    }),
  );

  // El ADMIN publica comunicados; el COMUNICADOR solo su AVISO_DECANATO.
  // El caso de uso discrimina tipo, autoría y emisor.
  router.post(
    '/:id/publicar',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const body = parseBody(publicarComunicadoSchema, req.body);
      const result = await deps.publicar.ejecutar(requireAuth(req)!, id, {
        programadoPara: body.programado_para,
        expiraAt: body.expira_at,
      });
      res.json({ data: result });
    }),
  );

  router.post(
    '/:id/archivar',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.archivar.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  // Desarchivar: ARCHIVADO -> BORRADOR (autor o ADMIN; el caso de uso afina).
  router.post(
    '/:id/desarchivar',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.desarchivar.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  router.put(
    '/:id/portada',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const body = parseBody(asignarPortadaSchema, req.body);
      const result = await deps.asignarPortada.ejecutar(
        requireAuth(req)!,
        id,
        body.adjunto_id,
        body.pie,
      );
      res.json({ data: result });
    }),
  );

  router.delete(
    '/:id/portada',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.asignarPortada.ejecutar(requireAuth(req)!, id, null);
      res.json({ data: result });
    }),
  );

  router.get(
    '/:id/portada',
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.urlPortada.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  // ── Confirmación positiva y opcional del lector ──
  // Sin authorize(): todos los roles autenticados la emiten. Las reglas
  // (PUBLICADO, no autor, comunicado visible por RLS) las aplica el caso
  // de uso + la segunda barrera de RLS. 204 sin cuerpo; idempotente.
  router.post(
    '/:id/interes',
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      await deps.marcarInteres.ejecutar(requireAuth(req)!, id);
      res.status(204).send();
    }),
  );

  router.delete(
    '/:id/interes',
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      await deps.retirarInteres.ejecutar(requireAuth(req)!, id);
      res.status(204).send();
    }),
  );

  router.get(
    '/:id/estadisticas',
    authorize('COMUNICADOR'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.estadisticas.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  return router;
}
