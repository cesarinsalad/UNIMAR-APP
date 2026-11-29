import type { PerfilUsuario } from '@/features/identidad/types';
import {
  evaluarAccesoWeb,
  primerPerfilWeb,
  rutaInicioAutenticado,
  rutaPermitidaAdminSistemaWeb,
  rutaPermitidaStaffWeb,
} from './accesoWeb';

describe('rutaPermitidaStaffWeb', () => {
  it('la consola y sus deep-links pasan', () => {
    expect(rutaPermitidaStaffWeb('/gestion')).toBe(true);
    expect(rutaPermitidaStaffWeb('/gestion?seccion=colas&estado=PENDIENTE')).toBe(true);
    expect(rutaPermitidaStaffWeb('/gestion/eventos')).toBe(true);
    expect(rutaPermitidaStaffWeb('/gestion/comunicados')).toBe(true);
  });

  it('la bandeja de notificaciones pasa para staff', () => {
    expect(rutaPermitidaStaffWeb('/notificaciones')).toBe(true);
  });

  it('el flujo editorial pasa: editores y detalles por uuid', () => {
    expect(rutaPermitidaStaffWeb('/comunicados/nuevo')).toBe(true);
    expect(rutaPermitidaStaffWeb('/comunicados/nuevo?id=abc')).toBe(true);
    expect(rutaPermitidaStaffWeb('/eventos/nuevo')).toBe(true);
    expect(
      rutaPermitidaStaffWeb('/comunicados/100828bd-91ef-43da-8008-e27e8996f7e7'),
    ).toBe(true);
    expect(
      rutaPermitidaStaffWeb('/eventos/155cd524-0160-4f14-90f6-cabe1ea9757b'),
    ).toBe(true);
  });

  it('segmentos no-uuid y el resto del app rebota', () => {
    expect(rutaPermitidaStaffWeb('/comunicados/mis')).toBe(false);
    expect(rutaPermitidaStaffWeb('/comunicados/listado')).toBe(false);
    expect(rutaPermitidaStaffWeb('/eventos/listado')).toBe(false);
    expect(rutaPermitidaStaffWeb('/')).toBe(false);
    expect(rutaPermitidaStaffWeb('/academico/pensum')).toBe(false);
    expect(rutaPermitidaStaffWeb('/')).toBe(false);
  });

  it('uuid inválido (p. ej. subruta inventada) rebota', () => {
    expect(rutaPermitidaStaffWeb('/comunicados/titulo-nota')).toBe(false);
    expect(rutaPermitidaStaffWeb('/comunicados/123')).toBe(false);
  });
});

describe('evaluarAccesoWeb', () => {
  it('login siempre pasa', () => {
    expect(evaluarAccesoWeb('/login', null)).toBe('pasar');
    expect(evaluarAccesoWeb('/login', 'ESTUDIANTE')).toBe('pasar');
    expect(evaluarAccesoWeb('/login', 'ADMIN')).toBe('pasar');
  });

  it('sin sesión: pasa (el guard de token del (app) decide → /login)', () => {
    expect(evaluarAccesoWeb('/', null)).toBe('pasar');
    expect(evaluarAccesoWeb('/gestion', null)).toBe('pasar');
  });

  it.each(['ESTUDIANTE', 'PROFESOR', 'PERSONAL'] as const)(
    '%s autenticado en web: bloquear (screen "solo móvil")',
    (rol) => {
      expect(evaluarAccesoWeb('/', rol)).toBe('bloquear');
      expect(evaluarAccesoWeb('/comunicados', rol)).toBe('bloquear');
      expect(evaluarAccesoWeb('/gestion', rol)).toBe('bloquear');
      expect(evaluarAccesoWeb('/admin', rol)).toBe('bloquear');
      expect(evaluarAccesoWeb('/mapa', rol)).toBe('bloquear');
      expect(evaluarAccesoWeb('/mapa?aula=A21', rol)).toBe('bloquear');
    },
  );

  it('ADMIN_SISTEMA: /admin pasa; cualquier otra ruta (incluidas / y /gestion) → irAdmin', () => {
    expect(evaluarAccesoWeb('/admin', 'ADMIN_SISTEMA')).toBe('pasar');
    expect(evaluarAccesoWeb('/admin/usuarios', 'ADMIN_SISTEMA')).toBe('pasar');
    expect(evaluarAccesoWeb('/admin?seccion=roles', 'ADMIN_SISTEMA')).toBe('pasar');
    expect(evaluarAccesoWeb('/login', 'ADMIN_SISTEMA')).toBe('pasar');
    expect(evaluarAccesoWeb('/', 'ADMIN_SISTEMA')).toBe('irAdmin');
    expect(evaluarAccesoWeb('/gestion', 'ADMIN_SISTEMA')).toBe('irAdmin');
    expect(evaluarAccesoWeb('/notificaciones', 'ADMIN_SISTEMA')).toBe('irAdmin');
    expect(evaluarAccesoWeb('/administrar', 'ADMIN_SISTEMA')).toBe('irAdmin');
    expect(evaluarAccesoWeb('/mapa', 'ADMIN_SISTEMA')).toBe('irAdmin');
  });

  it('staff: fuera de gestión/notificaciones → irGestion (incluidas / y /admin)', () => {
    expect(evaluarAccesoWeb('/', 'ADMIN')).toBe('irGestion');
    expect(evaluarAccesoWeb('/academico/pensum', 'ADMIN')).toBe('irGestion');
    expect(evaluarAccesoWeb('/admin', 'ADMIN')).toBe('irGestion');
    expect(evaluarAccesoWeb('/admin', 'COMUNICADOR')).toBe('irGestion');
    // El mapa es solo móvil: ni el acceso directo por URL pasa en web.
    expect(evaluarAccesoWeb('/mapa', 'ADMIN')).toBe('irGestion');
    expect(evaluarAccesoWeb('/mapa?aula=A21', 'COMUNICADOR')).toBe('irGestion');
  });

  it('staff: consola, flujo editorial y notificaciones pasan', () => {
    expect(evaluarAccesoWeb('/gestion', 'COMUNICADOR')).toBe('pasar');
    expect(evaluarAccesoWeb('/gestion?seccion=eventos', 'ADMIN')).toBe('pasar');
    expect(evaluarAccesoWeb('/notificaciones', 'COMUNICADOR')).toBe('pasar');
    expect(evaluarAccesoWeb('/comunicados/nuevo', 'COMUNICADOR')).toBe('pasar');
    expect(
      evaluarAccesoWeb(
        '/comunicados/100828bd-91ef-43da-8008-e27e8996f7e7',
        'ADMIN',
      ),
    ).toBe('pasar');
  });
});

describe('rutaPermitidaAdminSistemaWeb', () => {
  it('admite /admin, subrutas y querystring sin abrir prefijos similares', () => {
    expect(rutaPermitidaAdminSistemaWeb('/admin')).toBe(true);
    expect(rutaPermitidaAdminSistemaWeb('/admin/')).toBe(true);
    expect(rutaPermitidaAdminSistemaWeb('/admin?seccion=roles')).toBe(true);
    expect(rutaPermitidaAdminSistemaWeb('/administrar')).toBe(false);
    expect(rutaPermitidaAdminSistemaWeb('/gestion')).toBe(false);
  });
});

describe('rutaInicioAutenticado', () => {
  it('en web dirige al staff (ADMIN y COMUNICADOR) a /gestion', () => {
    expect(rutaInicioAutenticado('ADMIN', true)).toBe('/gestion');
    expect(rutaInicioAutenticado('COMUNICADOR', true)).toBe('/gestion');
  });

  it('dirige a ADMIN_SISTEMA a /admin en web y en nativo', () => {
    expect(rutaInicioAutenticado('ADMIN_SISTEMA', true)).toBe('/admin');
    expect(rutaInicioAutenticado('ADMIN_SISTEMA', false)).toBe('/admin');
  });

  it('en web dirige a lectores o sin rol a /', () => {
    for (const rol of ['ESTUDIANTE', 'PROFESOR', 'PERSONAL'] as const) {
      expect(rutaInicioAutenticado(rol, true)).toBe('/');
    }
    expect(rutaInicioAutenticado(null, true)).toBe('/');
  });

  it('en nativo dirige a / para roles distintos de ADMIN_SISTEMA', () => {
    for (const rol of [
      'ADMIN',
      'COMUNICADOR',
      'ESTUDIANTE',
      'PROFESOR',
      'PERSONAL',
    ] as const) {
      expect(rutaInicioAutenticado(rol, false)).toBe('/');
    }
    expect(rutaInicioAutenticado(null, false)).toBe('/');
  });
});

describe('primerPerfilWeb', () => {
  const base = {
    decanatoId: 5,
    decanatoNombre: 'Ingeniería y Afines',
    carreraId: null,
    trimestre: null,
    esEgresado: false,
  };

  it('elige el perfil principal si es web; si no, el primer perfil web disponible', () => {
    const perfiles: PerfilUsuario[] = [
      { id: '1', rol: 'ESTUDIANTE', ...base, esPrincipal: true },
      { id: '2', rol: 'COMUNICADOR', ...base, esPrincipal: false },
      { id: '3', rol: 'ADMIN', ...base, decanatoId: null, decanatoNombre: null, esPrincipal: false },
    ];
    expect(primerPerfilWeb(perfiles)?.id).toBe('2');

    const soloLectores: PerfilUsuario[] = [
      { id: '1', rol: 'ESTUDIANTE', ...base, esPrincipal: true },
      { id: '2', rol: 'PROFESOR', ...base, esPrincipal: false },
    ];
    expect(primerPerfilWeb(soloLectores)).toBeNull();
  });
});
