import type { AxiosError } from 'axios';

import { ApiError } from '@/shared/api/axios';
import {
  ajustarDiaCompleto,
  audienciaParaEvento,
  etiquetaRecordatorioMinutos,
  finPredeterminado,
  mensajeErrorEvento,
  PRESETS_RECORDATORIO,
  sincronizarCambioFecha,
  sincronizarCambioHoraInicio,
  tieneErroresEvento,
  validarFormularioEvento,
} from './formulario-evento';

const INICIO = new Date(2026, 8, 16, 9, 0, 0, 0); // 16 sep 09:00 local

describe('validarFormularioEvento', () => {
  it('formularío sano → sin errores', () => {
    expect(
      tieneErroresEvento(
        validarFormularioEvento({ titulo: 't', descripcion: null, lugar: null, inicio: INICIO, fin: finPredeterminado(INICIO) }),
      ),
    ).toBe(false);
  });

  it('título requerido y ≤200', () => {
    expect(validarFormularioEvento({ titulo: '  ', descripcion: null, lugar: null, inicio: INICIO, fin: null }).titulo).toBe(
      'Escribe un título para el evento.',
    );
    expect(validarFormularioEvento({ titulo: 'x'.repeat(201), descripcion: null, lugar: null, inicio: INICIO, fin: null }).titulo).toContain(
      '200',
    );
  });

  it('descripción ≤2000 (null permitido)', () => {
    expect(validarFormularioEvento({ titulo: 't', descripcion: null, lugar: null, inicio: INICIO, fin: null }).descripcion).toBeNull();
    expect(validarFormularioEvento({ titulo: 't', descripcion: 'd'.repeat(2001), lugar: null, inicio: INICIO, fin: null }).descripcion).toContain(
      '2000',
    );
  });

  it('lugar ≤120 y no vacío si está presente', () => {
    expect(validarFormularioEvento({ titulo: 't', descripcion: null, lugar: null, inicio: INICIO, fin: null }).lugar).toBeNull();
    expect(validarFormularioEvento({ titulo: 't', descripcion: null, lugar: 'Aula 16', inicio: INICIO, fin: null }).lugar).toBeNull();
    expect(validarFormularioEvento({ titulo: 't', descripcion: null, lugar: '   ', inicio: INICIO, fin: null }).lugar).toBe(
      'Escribe una ubicación válida o deja el campo en blanco.',
    );
    expect(validarFormularioEvento({ titulo: 't', descripcion: null, lugar: 'x'.repeat(121), inicio: INICIO, fin: null }).lugar).toContain('120');
  });

  it('rango: fin antes que inicio → error', () => {
    expect(
      validarFormularioEvento({
        titulo: 't',
        descripcion: null,
        lugar: null,
        inicio: INICIO,
        fin: new Date(INICIO.getTime() - 1),
      }).rango,
    ).toBe('La hora de finalización debe ser posterior a la hora de inicio.');
  });
});

describe('finPredeterminado (Opción A)', () => {
  it('inicio + 1 hora', () => {
    expect(finPredeterminado(INICIO).getTime() - INICIO.getTime()).toBe(3_600_000);
  });
});

describe('ajustarDiaCompleto', () => {
  it('activo → inicio 00:00 y fin 23:59:59.999 del día del inicio', () => {
    const fin = new Date(2026, 8, 17, 10, 0);
    const r = ajustarDiaCompleto(INICIO, fin, true);
    expect(r.inicio.getHours()).toBe(0);
    expect(r.inicio.getMinutes()).toBe(0);
    expect(r.fin!.getDate()).toBe(16);
    expect(r.fin!.getHours()).toBe(23);
    expect(r.fin!.getMinutes()).toBe(59);
  });

  it('sin fin (null) mantiene null el fin', () => {
    const r = ajustarDiaCompleto(INICIO, null, true);
    expect(r.fin).toBeNull();
  });

  it('desactivado devuelve el par sin tocar', () => {
    const fin = new Date(2026, 8, 16, 11, 0);
    const r = ajustarDiaCompleto(INICIO, fin, false);
    expect(r.inicio).toBe(INICIO);
    expect(r.fin).toBe(fin);
  });
});

describe('PRESETS_RECORDATORIO', () => {
  it('los 5 presets pactados y el primero es "sin recordatorio"', () => {
    expect(PRESETS_RECORDATORIO).toHaveLength(5);
    expect(PRESETS_RECORDATORIO.map((p) => p.minutos)).toEqual([null, 15, 30, 60, 1440]);
  });
});

describe('audienciaParaEvento', () => {
  it('PERSONAL → null (no aplica)', () => {
    expect(audienciaParaEvento('ESTUDIANTE', 'PERSONAL', 5, [3])).toBeNull();
  });

  it('OFICIAL + COMUNICADOR → fijo su decanato (anti-global; [] prohibido)', () => {
    expect(audienciaParaEvento('COMUNICADOR', 'OFICIAL', 5, [])).toEqual([5]);
    expect(audienciaParaEvento('COMUNICADOR', 'OFICIAL', 5, null)).toEqual([5]);
    expect(audienciaParaEvento('COMUNICADOR', 'OFICIAL', null, [3])).toBeNull();
  });

  it('OFICIAL + ADMIN → selección libre con [] (GLOBAL)', () => {
    expect(audienciaParaEvento('ADMIN', 'OFICIAL', null, [])).toEqual([]);
    expect(audienciaParaEvento('ADMIN', 'OFICIAL', null, [3, 5])).toEqual([3, 5]);
    expect(audienciaParaEvento('ADMIN', 'OFICIAL', null, null)).toEqual([]);
  });

  it('OFICIAL + ESTUDIANTE (no puede crear oficiales) → [] defensivo', () => {
    expect(audienciaParaEvento('ESTUDIANTE', 'OFICIAL', 5, null)).toEqual([]);
  });
});

describe('etiquetaRecordatorioMinutos', () => {
  it('null → sin chip', () => {
    expect(etiquetaRecordatorioMinutos(null)).toBeNull();
  });

  it.each([
    [15, 'Avisa 15 minutos antes'],
    [30, 'Avisa 30 minutos antes'],
    [60, 'Avisa 1 hora antes'],
    [1440, 'Avisa 1 día antes'],
  ])('preset %v → %s', (minutos, esperado) => {
    expect(etiquetaRecordatorioMinutos(minutos)).toBe(esperado);
  });

  it('valor arbitrario <60 → texto generado', () => {
    expect(etiquetaRecordatorioMinutos(45)).toBe('Avisa 45 min antes');
  });

  it('valor arbitrario en horas exactas', () => {
    expect(etiquetaRecordatorioMinutos(120)).toBe('Avisa 2 h antes');
    expect(etiquetaRecordatorioMinutos(90)).toBe('Avisa 1.5 h antes');
  });
});

describe('sincronizarCambioFecha', () => {
  it('con todo el día activo mantiene inicio 00:00 y fin 23:59:59.999 en la nueva fecha', () => {
    const nuevaFecha = new Date(2026, 10, 25, 10, 30, 0, 0);
    const finActual = new Date(2026, 8, 16, 23, 59, 59, 999);
    const r = sincronizarCambioFecha(nuevaFecha, finActual, true, true);
    expect(r.inicio.getFullYear()).toBe(2026);
    expect(r.inicio.getMonth()).toBe(10);
    expect(r.inicio.getDate()).toBe(25);
    expect(r.inicio.getHours()).toBe(0);
    expect(r.inicio.getMinutes()).toBe(0);
    expect(r.fin?.getFullYear()).toBe(2026);
    expect(r.fin?.getMonth()).toBe(10);
    expect(r.fin?.getDate()).toBe(25);
    expect(r.fin?.getHours()).toBe(23);
    expect(r.fin?.getMinutes()).toBe(59);
  });

  it('sin hora de fin devuelve fin null', () => {
    const nuevaFecha = new Date(2026, 10, 25, 9, 0, 0, 0);
    const r = sincronizarCambioFecha(nuevaFecha, null, false, false);
    expect(r.inicio).toBe(nuevaFecha);
    expect(r.fin).toBeNull();
  });

  it('con hora de fin conserva la hora de fin en el nuevo día si sigue siendo posterior', () => {
    const nuevaFecha = new Date(2026, 10, 25, 9, 0, 0, 0);
    const finActual = new Date(2026, 8, 16, 11, 30, 0, 0);
    const r = sincronizarCambioFecha(nuevaFecha, finActual, true, false);
    expect(r.fin?.getFullYear()).toBe(2026);
    expect(r.fin?.getMonth()).toBe(10);
    expect(r.fin?.getDate()).toBe(25);
    expect(r.fin?.getHours()).toBe(11);
    expect(r.fin?.getMinutes()).toBe(30);
  });

  it('si finActual es null o quedaría antes del inicio, usa inicio + 1h', () => {
    const nuevaFecha = new Date(2026, 10, 25, 14, 0, 0, 0);
    const rSinFin = sincronizarCambioFecha(nuevaFecha, null, true, false);
    expect(rSinFin.fin?.getTime()).toBe(finPredeterminado(nuevaFecha).getTime());

    const finPrevio = new Date(2026, 8, 16, 12, 0, 0, 0);
    const rAntes = sincronizarCambioFecha(nuevaFecha, finPrevio, true, false);
    expect(rAntes.fin?.getTime()).toBe(finPredeterminado(nuevaFecha).getTime());
  });
});

describe('sincronizarCambioHoraInicio', () => {
  it('sin hora de fin devuelve fin null', () => {
    const nuevoInicio = new Date(2026, 8, 16, 15, 0, 0, 0);
    const r = sincronizarCambioHoraInicio(nuevoInicio, null, false);
    expect(r.inicio).toBe(nuevoInicio);
    expect(r.fin).toBeNull();
  });

  it('desplaza el fin a inicio + 1h si fin es igual o anterior al nuevo inicio', () => {
    const nuevoInicio = new Date(2026, 8, 16, 14, 0, 0, 0);
    const finIgual = new Date(2026, 8, 16, 14, 0, 0, 0);
    const rIgual = sincronizarCambioHoraInicio(nuevoInicio, finIgual, true);
    expect(rIgual.fin?.getTime()).toBe(finPredeterminado(nuevoInicio).getTime());

    const finAnterior = new Date(2026, 8, 16, 12, 0, 0, 0);
    const rAnterior = sincronizarCambioHoraInicio(nuevoInicio, finAnterior, true);
    expect(rAnterior.fin?.getTime()).toBe(finPredeterminado(nuevoInicio).getTime());
  });

  it('conserva el fin cuando sigue siendo posterior al nuevo inicio', () => {
    const nuevoInicio = new Date(2026, 8, 16, 10, 0, 0, 0);
    const finPosterior = new Date(2026, 8, 16, 13, 0, 0, 0);
    const r = sincronizarCambioHoraInicio(nuevoInicio, finPosterior, true);
    expect(r.fin).toBe(finPosterior);
  });
});

describe('mensajeErrorEvento', () => {
  const axiosDummy = {} as AxiosError;

  it('traduce errores de red y no-ApiError a un mensaje claro de conexión', () => {
    expect(mensajeErrorEvento(new Error('Network Error'))).toBe(
      'No pudimos conectarnos con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.',
    );
    expect(
      mensajeErrorEvento(new ApiError('Network Error', 0, 'UNKNOWN_ERROR', axiosDummy)),
    ).toBe(
      'No pudimos conectarnos con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.',
    );
    expect(
      mensajeErrorEvento(
        new ApiError('timeout of 15000ms exceeded', 0, 'UNKNOWN_ERROR', axiosDummy),
      ),
    ).toBe(
      'No pudimos conectarnos con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.',
    );
  });

  it('traduce errores HTTP 401, 403, 404 y 5xx sin exponer detalles técnicos', () => {
    expect(
      mensajeErrorEvento(new ApiError('Token inválido o expirado', 401, 'UNAUTHORIZED', axiosDummy)),
    ).toBe('Tu sesión expiró. Vuelve a iniciar sesión para continuar.');
    expect(
      mensajeErrorEvento(new ApiError('Se requiere rol ADMIN', 403, 'FORBIDDEN', axiosDummy)),
    ).toBe('No tienes permiso para realizar esta acción.');
    expect(
      mensajeErrorEvento(
        new ApiError(
          'Solo un administrador puede crear eventos institucionales o feriados.',
          403,
          'FORBIDDEN',
          axiosDummy,
        ),
      ),
    ).toBe('Solo un administrador puede crear eventos institucionales o feriados.');
    expect(
      mensajeErrorEvento(new ApiError('Evento no encontrado', 404, 'NOT_FOUND', axiosDummy)),
    ).toBe('No encontramos este evento. Es posible que haya sido eliminado.');
    expect(
      mensajeErrorEvento(
        new ApiError('Request failed with status code 500', 500, 'INTERNAL_ERROR', axiosDummy),
      ),
    ).toBe(
      'Ocurrió un problema en el servidor al guardar el evento. Inténtalo de nuevo en unos momentos.',
    );
  });

  it('oculta mensajes técnicos de Zod en inglés y limpia prefijos de campo en snake_case', () => {
    expect(
      mensajeErrorEvento(
        new ApiError(
          'fin_at: Invalid input: expected string, received null; lugar: Invalid input: expected string, received null',
          400,
          'BAD_REQUEST',
          axiosDummy,
        ),
      ),
    ).toBe(
      'Algunos datos del formulario no son válidos. Revisa los campos e inténtalo de nuevo.',
    );
    expect(
      mensajeErrorEvento(
        new ApiError(
          'fin_at: La hora de finalización debe ser posterior a la hora de inicio.',
          400,
          'BAD_REQUEST',
          axiosDummy,
        ),
      ),
    ).toBe('La hora de finalización debe ser posterior a la hora de inicio.');
  });
});
