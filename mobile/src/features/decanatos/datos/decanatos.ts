import type { Decanato, HorarioDecanato } from '../types';

/**
 * Contactos oficiales de los decanatos (fuente: unimar.edu.ve/deaneries y
 * las páginas de cada área académica). Para actualizar: editar este archivo
 * y `REVISADO_EL`. Los correos se normalizan a minúsculas; no se replican
 * fotografías ni datos de relleno de la web.
 */
export const REVISADO_EL = '2026-11-23';
export const REVISADO_EL_TEXTO = '23 de noviembre de 2026';

export const HORARIO_DECANATOS: HorarioDecanato = {
  dias: 'Lunes a viernes',
  tramos: [
    { etiqueta: 'Mañana', inicio: '8:00 a. m.', fin: '12:00 m.' },
    { etiqueta: 'Tarde', inicio: '1:00 p. m.', fin: '5:00 p. m.' },
  ],
};

export const URL_DIRECTORIO_CONTACTOS = 'https://www.unimar.edu.ve/contact-us';

const URL_UNIMAR = 'https://www.unimar.edu.ve';

/** Directorio completo, en orden de aparición. */
export const CATALOGO_DECANATOS: readonly Decanato[] = [
  {
    id: 'humanidades-artes-educacion',
    nombre: 'Humanidades, Artes y Educación',
    grupo: 'pregrado',
    descripcion: 'Diseño, idiomas, educación, comunicación y turismo',
    carreras: [
      'Artes, mención Diseño Gráfico',
      'Idiomas Modernos',
      'Psicología, mención Intervención Social',
      'Educación Integral',
      'Comunicación Social',
      'Turismo',
    ],
    autoridades: [
      {
        cargo: 'Decano',
        nombre: 'Benito Marcano',
        correo: 'bmarcano.3599@unimar.edu.ve',
      },
    ],
    correo: 'decanato.humarte@unimar.edu.ve',
    telefono: '+58 412-2265956',
    telefonoDestino: 'tel:+584122265956',
    horario: HORARIO_DECANATOS,
    urlOficial: `${URL_UNIMAR}/humarte-deanery`,
  },
  {
    id: 'ciencias-juridicas-politicas',
    nombre: 'Ciencias Jurídicas y Políticas',
    grupo: 'pregrado',
    descripcion: 'Derecho',
    carreras: ['Derecho'],
    autoridades: [
      {
        cargo: 'Decano',
        nombre: 'Ledwy Díaz Díaz',
        correo: 'ldiaz.5934@unimar.edu.ve',
      },
      {
        cargo: 'Asistente',
        nombre: 'Marianny De Lira',
        correo: 'mde_lira.3797@unimar.edu.ve',
      },
    ],
    correo: 'decanato.derecho@unimar.edu.ve',
    telefono: '+58 412-2265859',
    telefonoDestino: 'tel:+584122265859',
    horario: HORARIO_DECANATOS,
    urlOficial: `${URL_UNIMAR}/cjyp-deanery`,
  },
  {
    id: 'ciencias-economicas-sociales',
    nombre: 'Ciencias Económicas y Sociales',
    grupo: 'pregrado',
    descripcion: 'Administración y contaduría',
    carreras: ['Administración', 'Contaduría Pública'],
    autoridades: [
      {
        cargo: 'Decana',
        nombre: 'Verónica Ruiz Suárez',
        correo: 'vruiz.1642@unimar.edu.ve',
      },
      {
        cargo: 'Asistente',
        nombre: 'Egibell Marín Verde',
        correo: 'emarin.5588@unimar.edu.ve',
      },
    ],
    correo: 'decanato.ceys@unimar.edu.ve',
    telefono: '+58 412-2265858',
    telefonoDestino: 'tel:+584122265858',
    horario: HORARIO_DECANATOS,
    urlOficial: `${URL_UNIMAR}/ceys-deanery`,
  },
  {
    id: 'ingenieria-afines',
    nombre: 'Ingeniería y Afines',
    grupo: 'pregrado',
    descripcion: 'Ingeniería de Sistemas e Industrial',
    carreras: ['Ingeniería de Sistemas', 'Ingeniería Industrial'],
    autoridades: [
      {
        cargo: 'Decano',
        nombre: 'Flavio J. Rosales S.',
        correo: 'flavio.rosales@unimar.edu.ve',
      },
      {
        cargo: 'Asistente',
        nombre: 'Nelly Cumaraima',
        correo: 'ncumaraima.9223@unimar.edu.ve',
      },
    ],
    correo: 'decanato.ingenieria@unimar.edu.ve',
    telefono: '+58 412-2265836',
    telefonoDestino: 'tel:+584122265836',
    horario: HORARIO_DECANATOS,
    urlOficial: `${URL_UNIMAR}/engineering-deanery`,
  },
  {
    id: 'estudios-generales',
    nombre: 'Estudios Generales',
    grupo: 'pregrado',
    descripcion: 'Formación general del ciclo inicial',
    carreras: [],
    autoridades: [
      {
        cargo: 'Decana',
        nombre: 'Damelis Vásquez de Villegas',
        correo: 'damelis.vasquez@unimar.edu.ve',
      },
      {
        cargo: 'Asistente',
        nombre: 'Julianny F. Marcano S.',
        correo: 'jmarcano.6347@unimar.edu.ve',
      },
    ],
    correo: 'decanato.estudiosgenerales@unimar.edu.ve',
    telefono: '+58 412-2265842',
    telefonoDestino: 'tel:+584122265842',
    horario: HORARIO_DECANATOS,
    urlOficial: `${URL_UNIMAR}/general-studies-deanery`,
  },
  {
    id: 'investigacion',
    nombre: 'Dirección de Investigación',
    grupo: 'postgrado',
    descripcion: 'Gestión y promoción de la investigación',
    carreras: [],
    autoridades: [
      {
        cargo: 'Directora General (E) de Investigación',
        nombre: 'Mariela Díaz Fernández',
        correo: 'mdiaz.4027@unimar.edu.ve',
      },
    ],
    correo: 'direccion.investigacion@unimar.edu.ve',
    telefono: '+58 295-2870466 ext. 115–117',
    telefonoDestino: 'tel:+582952870466',
    horario: HORARIO_DECANATOS,
    urlOficial: `${URL_UNIMAR}/postgraduate-department`,
  },
  {
    id: 'postgrado',
    nombre: 'Decanato de Postgrado',
    grupo: 'postgrado',
    descripcion: 'Maestrías y especializaciones',
    carreras: [],
    autoridades: [
      {
        cargo: 'Decano de Investigación y Postgrado',
        nombre: 'Rafael de Jesús Torrealba A.',
        correo: 'rtorrealba.1805@unimar.edu.ve',
      },
    ],
    correo: 'postgrado@unimar.edu.ve',
    telefono: '+58 295-2870466 ext. 115–117',
    telefonoDestino: 'tel:+582952870466',
    horario: HORARIO_DECANATOS,
    urlOficial: `${URL_UNIMAR}/postgraduate-department`,
  },
];
