import { Pool } from 'pg';
import { env } from './config/env';
import { createApp } from './app';
import { UnitOfWork } from './shared/kernel/unitOfWork';
import { EventBus } from './shared/kernel/eventos';
import { JwtService } from './shared/security/jwt';
import {
  AuthService,
  MockUniversityAuthService,
  PostgresUsuarioRepository,
  PostgresDecanatoRepository,
  PostgresCarreraRepository,
  PostgresPensumRepository,
  ListarDecanatos,
  ListarCarreras,
  ListarPensums,
  ObtenerPreferencias,
  ActualizarPreferencias,
  ListarUsuariosAdmin,
  ObtenerResumenRoles,
  CrearUsuarioAdmin,
  ActualizarUsuarioAdmin,
  decanatosRouter,
  carrerasRouter,
  pensumsRouter,
  preferenciasRouter,
  adminUsuariosRouter,
} from './modules/identidad';
import {
  BUCKET_ADJUNTOS,
  createComunicacionesModule,
  SupabaseStorageService,
} from './modules/comunicaciones';
import {
  createNotificacionesModule,
  seleccionarPushService,
  PostgresNotificacionRepository,
  PostgresDispositivoRepository,
} from './modules/notificaciones';
import { createCalendarioModule } from './modules/calendario';
import {
  createAcademicoModule,
  CachedUniversityAcademicService,
  MockUniversityAcademicService,
  ApiUniversityAcademicService,
} from './modules/academico';

// ─── Composition root (único lugar con new de implementaciones concretas) ───
const pool = new Pool({ connectionString: env.DATABASE_URL });
const uow = new UnitOfWork(pool);
const jwtService = new JwtService(env.JWT_SECRET, env.JWT_EXPIRES_IN);
const usuarioRepo = new PostgresUsuarioRepository();
const authService = new AuthService(
  new MockUniversityAuthService(),
  usuarioRepo,
  jwtService,
  uow,
);
const storageService = new SupabaseStorageService({
  url: env.SUPABASE_URL,
  publicUrl: env.SUPABASE_PUBLIC_URL || undefined,
  serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  bucket: BUCKET_ADJUNTOS,
});

// Push provider: seleccionar según env (Paso 3 — C3).
const pushService = seleccionarPushService(env.PUSH_PROVIDER);
console.log(`[push] proveedor=${env.PUSH_PROVIDER}`);

// Repositorios compartidos entre Notificaciones (fan-out, bandeja) y
// Calendario (job de recordatorios). Se instancian aquí y se inyectan a
// ambos módulos para evitar que Calendario importe el dominio de
// Notificaciones y mantener la regla de fronteras DSBC.
const notificacionRepo = new PostgresNotificacionRepository();
const dispositivoRepo = new PostgresDispositivoRepository();

// Bus de eventos + módulo de notificaciones + suscripciones del fan-out.
const bus = new EventBus();
const notificacionesModule = createNotificacionesModule({
  uow,
  jwtService,
  pushService,
  notificacionRepo,
  dispositivoRepo,
  suscriptoresCuotas: usuarioRepo,
});
// Las suscripciones se hacen aquí, en el composition root, para evitar
// acoplar el módulo de Notificaciones a una instancia concreta de bus.
// El bus publica los argumentos con el tipo unión `Evento`, así que los
// handlers reciben exactamente la variante correspondiente vía la estrecha
// utilidad `manejar` que ambos exponen.
bus.suscribir('COMUNICADO_PUBLICADO', (e) =>
  notificacionesModule.fanOutPublicado.manejar(e),
);
bus.suscribir('COMUNICADO_RECHAZADO', (e) =>
  notificacionesModule.fanOutRechazado.manejar(e),
);
bus.suscribir('EVENTO_OFICIAL_CREADO', (e) =>
  notificacionesModule.fanOutEventoOficialCreado.manejar(e),
);
bus.suscribir('NOTA_PUBLICADA', (e) =>
  notificacionesModule.fanOutNotaPublicada.manejar(e),
);
bus.suscribir('ALERTA_URGENTE_PUBLICADA', (e) =>
  notificacionesModule.fanOutAlertaUrgente.manejar(e),
);

const comunicacionesModule = createComunicacionesModule({
  uow,
  jwtService,
  storageService,
  eventos: bus,
});

// Módulo de calendario: recibe el bus para emitir EVENTO_OFICIAL_CREADO y
// los repos de Notificaciones (compartidos desde el composition root) para
// alimentar el job de recordatorios.
const calendarioModule = createCalendarioModule({
  uow,
  jwtService,
  eventos: bus,
  notifRepo: notificacionRepo,
  dispositivoRepo: dispositivoRepo,
  pushService,
});

// Módulo académico (Paso 5): selecciona entre el adapter real y el mock
// según `UNIMAR_API_URL`. El wrapper de caché se aplica al servicio
// elegido. El `usuarioRepo` de Identidad satisface los dos puertos del
// shared kernel (`ICedulaResolver` + `IUsuarioIdResolver`).
const academicBase = env.UNIMAR_API_URL
  ? new ApiUniversityAcademicService({
      baseUrl: env.UNIMAR_API_URL,
      apiKey: env.UNIMAR_API_KEY || undefined,
    })
  : new MockUniversityAcademicService();
const academicService = new CachedUniversityAcademicService(academicBase);

const academicoModule = createAcademicoModule({
  uow,
  jwtService,
  academicService,
  cedulaResolver: usuarioRepo,
  usuarioIdResolver: usuarioRepo,
  eventos: bus,
  sistemaApiKey: env.SISTEMA_API_KEY,
});

// Catálogo de decanatos y carreras (selectores de segmentación del cliente).
const listarDecanatos = new ListarDecanatos(
  new PostgresDecanatoRepository(),
  uow,
);
const listarCarreras = new ListarCarreras(
  new PostgresCarreraRepository(),
  uow,
);
const listarPensums = new ListarPensums(
  new PostgresPensumRepository(),
  uow,
);
const obtenerPreferencias = new ObtenerPreferencias(usuarioRepo, uow);
const actualizarPreferencias = new ActualizarPreferencias(usuarioRepo, uow);
const listarUsuariosAdmin = new ListarUsuariosAdmin(usuarioRepo, uow);
const obtenerResumenRoles = new ObtenerResumenRoles(usuarioRepo, uow);
const crearUsuarioAdmin = new CrearUsuarioAdmin(usuarioRepo, uow);
const actualizarUsuarioAdmin = new ActualizarUsuarioAdmin(usuarioRepo, uow);

const app = createApp({
  authService,
  jwtService,
  uow,
  decanatosRouter: decanatosRouter({ jwtService, listar: listarDecanatos }),
  carrerasRouter: carrerasRouter({ jwtService, listar: listarCarreras }),
  pensumsRouter: pensumsRouter({ jwtService, listar: listarPensums }),
  preferenciasRouter: preferenciasRouter({
    jwtService,
    obtener: obtenerPreferencias,
    actualizar: actualizarPreferencias,
  }),
  adminUsuariosRouter: adminUsuariosRouter({
    jwtService,
    listar: listarUsuariosAdmin,
    resumenRoles: obtenerResumenRoles,
    crear: crearUsuarioAdmin,
    actualizar: actualizarUsuarioAdmin,
  }),
  comunicacionesRouter: comunicacionesModule.router,
  notificacionesRouter: notificacionesModule.router,
  calendarioRouter: calendarioModule.router,
  academicoRouter: academicoModule.router,
  sistemaRouter: academicoModule.sistemaRouter,
});

const server = app.listen(env.PORT, () => {
  console.log(`[server] UNIMAR Campus BFF corriendo en http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

// Inicia los jobs en background (recordatorios de calendario, cuotas y
// archivado automático de comunicados vencidos).
calendarioModule.recordatoriosJob.iniciar();
notificacionesModule.recordatorioCuotasJob.iniciar();
comunicacionesModule.archivarVencidosJob.iniciar();

// ─── Shutdown gracioso ───
const shutdown = async (signal: string) => {
  console.log(`[server] ${signal} recibido. Cerrando conexiones...`);
  calendarioModule.recordatoriosJob.detener();
  notificacionesModule.recordatorioCuotasJob.detener();
  comunicacionesModule.archivarVencidosJob.detener();
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
