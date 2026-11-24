import type { ContactoServicio, ServicioAcademico } from '../types';

/**
 * Catálogo informativo de servicios académicos (fuente: unimar.edu.ve,
 * sección ESTUDIANTES). Es la única fuente de verdad del contenido: si la
 * universidad cambia pasos, requisitos o enlaces, se edita este archivo y se
 * actualiza `REVISADO_EL`.
 *
 * Criterios de redacción: mismos pasos y requisitos que la web, con erratas y
 * repeticiones corregidas; nada de contenido inventado. Biblioteca UNIMAR
 * queda fuera a propósito (su enlace no presta servicio).
 */
export const REVISADO_EL = '2026-11-23';
export const REVISADO_EL_TEXTO = '23 de noviembre de 2026';

const URL_UNIMAR = 'https://www.unimar.edu.ve';
const URL_TRAMITES = `${URL_UNIMAR}/academic-procedures`;
const URL_PAGOS = `${URL_UNIMAR}/payment-methods`;
const URL_PAGOS_ONLINE = `${URL_UNIMAR}/service/onlinepayment/inicio`;
const URL_PLANILLAS = `${URL_UNIMAR}/spreadsheets`;
const URL_CALENDARIO = `${URL_UNIMAR}/academic-calendar`;
const URL_CORREO = `${URL_UNIMAR}/institutional-mail`;
const URL_BECAS = `${URL_UNIMAR}/student-scholarships`;
const URL_COMUNITARIO = `${URL_UNIMAR}/community-service-info`;
const URL_AULA_MULTIMODAL = 'https://www.unimarcientifica.edu.ve/amu/';

const CONTROL_DE_ESTUDIOS: ContactoServicio = {
  etiqueta: 'Control de Estudios',
  tipo: 'email',
  valor: 'control.estudios@unimar.edu.ve',
  destino: 'mailto:control.estudios@unimar.edu.ve',
};

const COBRANZA: ContactoServicio = {
  etiqueta: 'Departamento de Cobranza',
  tipo: 'email',
  valor: 'cobranza@unimar.edu.ve',
  destino: 'mailto:cobranza@unimar.edu.ve',
};

const CORREO_MAESTRO: ContactoServicio = {
  etiqueta: 'Soporte de correo institucional',
  tipo: 'email',
  valor: 'mailmaster@unimar.edu.ve',
  destino: 'mailto:mailmaster@unimar.edu.ve',
};

const BIENESTAR: ContactoServicio = {
  etiqueta: 'Bienestar Estudiantil',
  tipo: 'email',
  valor: 'bienestar.estudiantil@unimar.edu.ve',
  destino: 'mailto:bienestar.estudiantil@unimar.edu.ve',
};

const SERVICIO_COMUNITARIO: ContactoServicio = {
  etiqueta: 'Servicio Comunitario',
  tipo: 'email',
  valor: 'servicio.comunitario@unimar.edu.ve',
  destino: 'mailto:servicio.comunitario@unimar.edu.ve',
};

const WHATSAPP_ADMINISTRACION: ContactoServicio = {
  etiqueta: 'WhatsApp · Dirección de Administración',
  tipo: 'whatsapp',
  valor: '+58 412-5957440',
  destino: 'https://wa.me/584125957440',
};

const CRIPTOPAGOS: ContactoServicio = {
  etiqueta: 'Criptopagos (USDT)',
  tipo: 'email',
  valor: 'criptopagos@unimar.edu.ve',
  destino: 'mailto:criptopagos@unimar.edu.ve',
};

/** Catálogo completo, en orden de aparición dentro del directorio. */
export const CATALOGO_SERVICIOS: readonly ServicioAcademico[] = [
  // ── Accesos directos ────────────────────────────────────────────────────
  {
    id: 'pagos-en-linea',
    tipo: 'enlace',
    titulo: 'Pagos en línea',
    descripcion: 'Sistema de Pagos Online de la universidad',
    categoria: 'pagos',
    icono: 'pago-online',
    destacado: true,
    url: URL_PAGOS_ONLINE,
  },
  {
    id: 'aula-multimodal',
    tipo: 'enlace',
    titulo: 'Aula Multimodal',
    descripcion: 'Plataforma de clases virtuales de UNIMAR',
    categoria: 'recursos',
    icono: 'aula',
    destacado: true,
    url: URL_AULA_MULTIMODAL,
  },

  // ── Trámites académicos ─────────────────────────────────────────────────
  {
    id: 'cambio-de-carrera',
    tipo: 'tramite',
    titulo: 'Cambio de carrera',
    descripcion: 'Pasa de una carrera UNIMAR a otra antes de pagar la matrícula.',
    categoria: 'tramites',
    icono: 'cambio-carrera',
    dirigidoA: 'Estudiantes regulares de pregrado. Aplica solo para carreras UNIMAR.',
    variantes: [
      {
        modalidad: 'presencial',
        pasos: [
          'Paga en la Dirección General de Administración el servicio de cambio de carrera, indicando tu nueva elección. Debe hacerse antes de pagar la matrícula del trimestre.',
          'Consigna la factura en el Departamento de Control de Estudios para efectuar el cambio y procesar las equivalencias internas.',
        ],
      },
      {
        modalidad: 'online',
        pasos: [
          'Verifica en el Sistema de Pagos Online, en «Tarifa de Servicio», el costo del cambio de carrera.',
          'Realiza la transferencia y registra el pago en el Sistema de Pagos Online.',
          'La Dirección General de Administración emitirá la factura y la enviará a Control de Estudios, que efectuará el cambio y procesará tus equivalencias internas.',
        ],
      },
    ],
    contactos: [CONTROL_DE_ESTUDIOS],
    urlOficial: URL_TRAMITES,
  },
  {
    id: 'reingreso',
    tipo: 'tramite',
    titulo: 'Reingreso',
    descripcion: 'Para estudiantes con 2 o más periodos académicos sin cursar.',
    categoria: 'tramites',
    icono: 'reingreso',
    dirigidoA: 'Estudiantes que hayan dejado de cursar 2 o más periodos académicos.',
    variantes: [
      {
        modalidad: 'presencial',
        pasos: [
          'Paga en la Dirección General de Administración el servicio de reingreso dentro del periodo de inscripción del trimestre.',
        ],
      },
      {
        modalidad: 'online',
        pasos: [
          'Verifica en el Sistema de Pagos Online, en «Tarifa de Servicio», el costo del reingreso al Sistema de Control de Estudios.',
          'Realiza la transferencia y registra el pago en el Sistema de Pagos Online.',
          'La Dirección General de Administración emitirá la factura; después podrás pagar e inscribir tu trimestre.',
        ],
      },
    ],
    contactos: [CONTROL_DE_ESTUDIOS],
    urlOficial: URL_TRAMITES,
  },
  {
    id: 'equivalencias',
    tipo: 'tramite',
    titulo: 'Equivalencias',
    descripcion: 'Reconocimiento de materias aprobadas en otra universidad.',
    categoria: 'tramites',
    icono: 'equivalencias',
    dirigidoA:
      'Estudiantes que provienen de otra institución de educación superior y desean reconocer materias.',
    pasos: [
      'Verifica el cronograma de recepción de documentación, publicado un mes antes del siguiente trimestre.',
      'Entrega los documentos exigidos por la Universidad para el expediente del trámite.',
      'Espera el lapso para el estudio previo de las materias que puedas aprobar.',
      'Si aceptas la cantidad de materias, paga el arancel correspondiente según tu carrera y entrega el expediente académico junto con la factura del servicio.',
      'Control de Estudios registra en el sistema las materias resultantes del estudio previo, y puedes iniciar tu trimestre.',
      'La Universidad envía el expediente a la universidad de origen y espera la resolución de esa institución.',
      'Recibidas las resoluciones de aprobación, se procede a la carga de notas.',
      'Retira tus documentos originales junto con la resolución emitida por la universidad que aprobó la equivalencia.',
    ],
    nota:
      'El arancel y la universidad de origen dependen de la carrera: Administración, Contaduría Pública, Derecho e Ingeniería de Sistemas se tramitan con la Universidad Centroccidental «Lisandro Alvarado»; Artes (Diseño Gráfico) e Idiomas Modernos, con La Universidad del Zulia. El trámite se consigna en Control de Estudios.',
    contactos: [CONTROL_DE_ESTUDIOS],
    urlOficial: URL_TRAMITES,
  },
  {
    id: 'retiro-de-trimestre',
    tipo: 'tramite',
    titulo: 'Retiro de trimestre',
    descripcion: 'Retiro formal del periodo académico durante las primeras 3 semanas.',
    categoria: 'tramites',
    icono: 'retiro-trimestre',
    dirigidoA: 'Estudiantes inscritos formalmente en la Universidad de Margarita.',
    variantes: [
      {
        modalidad: 'presencial',
        pasos: [
          'Entrega una comunicación escrita al Departamento de Control de Estudios y a la Dirección General de Administración (tres copias) manifestando tu decisión.',
          'Incluye tus datos personales, teléfono, número de cuenta, banco y titular de la cuenta donde se hará el reintegro. Si pagaste en efectivo, el reintegro se realiza por las taquillas de recepción.',
        ],
      },
      {
        modalidad: 'online',
        pasos: [
          'Envía la comunicación escrita al Departamento de Control de Estudios (control.estudios@unimar.edu.ve) para el retiro de las materias, y al Departamento de Cobranza (cobranza@unimar.edu.ve) para el trámite administrativo.',
          'Incluye tus datos personales, teléfono, número de cuenta, banco y titular de la cuenta donde se hará el reintegro.',
        ],
      },
    ],
    nota: 'Solo puede solicitarse durante las primeras 3 semanas de iniciado el trimestre.',
    contactos: [CONTROL_DE_ESTUDIOS, COBRANZA],
    urlOficial: URL_TRAMITES,
  },
  {
    id: 'retiro-de-materia',
    tipo: 'tramite',
    titulo: 'Retiro de materia',
    descripcion: 'Retira una asignatura inscrita durante las primeras 3 semanas de clases.',
    categoria: 'tramites',
    icono: 'retiro-materia',
    dirigidoA: 'Estudiantes con la asignatura inscrita en el trimestre en curso.',
    variantes: [
      {
        modalidad: 'presencial',
        pasos: [
          'Acude al Departamento de Control de Estudios con tu registro de inscripción y solicita el retiro de la asignatura.',
          'Revisa en el portal de alumnos en línea que la materia ya no aparezca en tu inscripción.',
        ],
      },
      {
        modalidad: 'online',
        pasos: [
          'Envía la solicitud al correo de Control de Estudios (control.estudios@unimar.edu.ve) indicando nombre y apellido, cédula de identidad, carrera y asignatura.',
          'Cuando te notifiquen el retiro, revisa en el portal de alumnos en línea las materias que se mantienen en tu inscripción.',
        ],
      },
    ],
    nota: 'Debe realizarse dentro de las 3 semanas posteriores al inicio de clases.',
    contactos: [CONTROL_DE_ESTUDIOS],
    urlOficial: URL_TRAMITES,
  },
  {
    id: 'extra-creditos',
    tipo: 'tramite',
    titulo: 'Solicitud de extra créditos',
    descripcion: 'Para estudiantes de 9.º trimestre con promedio igual o mayor a 14 puntos.',
    categoria: 'tramites',
    icono: 'extra-creditos',
    dirigidoA: 'Estudiantes en 9.º trimestre con promedio igual o mayor a 14 puntos.',
    pasos: [
      'Verifica el cronograma de recepción de la planilla «Extra Crédito».',
      'Completa la solicitud y envíala al correo de Control de Estudios (control.estudios@unimar.edu.ve) dentro del periodo establecido.',
      'Control de Estudios evalúa las solicitudes, levanta el acta de unidades de crédito aprobadas y la publica.',
    ],
    nota:
      'Si no tienes el índice académico requerido, puedes optar a la excepción del Parágrafo Único del artículo 14 de las Normas Operativas para el proceso de inscripción de la Universidad de Margarita.',
    contactos: [CONTROL_DE_ESTUDIOS],
    urlOficial: URL_TRAMITES,
  },

  // ── Pagos ───────────────────────────────────────────────────────────────
  {
    id: 'metodos-de-pago',
    tipo: 'ficha',
    titulo: 'Métodos de pago',
    descripcion: 'Pago móvil, tarjetas, divisas, Zelle, USDT y caja.',
    categoria: 'pagos',
    icono: 'metodos-pago',
    bloques: [
      { tipo: 'subtitulo', texto: 'Pagos en línea' },
      {
        tipo: 'parrafo',
        texto:
          'El Sistema de Pagos Online acepta pago móvil (C2P), tarjeta de débito del Banco Mercantil, tarjeta de crédito nacional o internacional y BanescoPagos.',
      },
      {
        tipo: 'enlaces',
        items: [
          {
            etiqueta: 'Abrir el Sistema de Pagos Online',
            url: URL_PAGOS_ONLINE,
            descripcion: 'unimar.edu.ve · Pagos en línea',
          },
        ],
      },
      { tipo: 'subtitulo', texto: 'Depósitos en divisas' },
      {
        tipo: 'parrafo',
        texto:
          'Banco Nacional de Crédito, a nombre de Universidad de Margarita, UNIMAR, A.C. (RIF J-30660040-0), cuenta 0191 0146 1123 00009652. El monto debe incluir el 3 % del IGTF.',
      },
      {
        tipo: 'parrafo',
        texto:
          'Envía la captura de la planilla de depósito al WhatsApp de la Dirección de Administración, indicando tus datos personales y el concepto.',
      },
      { tipo: 'subtitulo', texto: 'Zelle' },
      {
        tipo: 'parrafo',
        texto:
          'Correo unimarllc@unimar.edu.ve. Suma el 3 % del IGTF y envía la captura de la transacción con nombre, apellido, cédula, correo y monto al WhatsApp de Administración.',
      },
      { tipo: 'subtitulo', texto: 'USDT' },
      {
        tipo: 'parrafo',
        texto:
          'Correo criptopagos@unimar.edu.ve. El monto de la transferencia debe incluir el 3 % adicional por IGTF.',
      },
      { tipo: 'subtitulo', texto: 'Caja' },
      {
        tipo: 'parrafo',
        texto:
          'Taquillas en el campus universitario, con la tasa oficial del BCV del día del pago. Aceptan tarjetas de débito y crédito de cualquier banco, nacionales e internacionales, y efectivo.',
      },
      {
        tipo: 'aviso',
        texto: 'Horario de caja: lunes a viernes, de 8:00 a. m. a 12:00 m. y de 1:00 p. m. a 4:30 p. m.',
      },
      { tipo: 'contactos', items: [WHATSAPP_ADMINISTRACION, CRIPTOPAGOS] },
    ],
    urlOficial: URL_PAGOS,
  },
  {
    id: 'planillas',
    tipo: 'ficha',
    titulo: 'Planillas y formularios',
    descripcion: 'Formatos oficiales en PDF para descargar.',
    categoria: 'pagos',
    icono: 'planillas',
    bloques: [
      {
        tipo: 'parrafo',
        texto:
          'Formatos oficiales de la universidad. Descarga la planilla, llénala y entrégala en el departamento correspondiente.',
      },
      {
        tipo: 'enlaces',
        titulo: 'Planillas de pregrado',
        items: [
          {
            etiqueta: 'Solicitud de inscripción y carta compromiso',
            url: `${URL_UNIMAR}/docs-unimar/templates/planilla-solicitud-de-inscripcion.pdf`,
          },
          {
            etiqueta: 'Solicitud Extra Créditos',
            url: `${URL_UNIMAR}/docs-unimar/templates/planilla-solicitud-extracreditos.pdf`,
          },
          {
            etiqueta: 'Solicitud de Becas',
            url: `${URL_UNIMAR}/docs-unimar/templates/planilla-solicitud-beca.pdf`,
          },
          {
            etiqueta: 'Solicitud de títulos y requisitos de grado',
            url: `${URL_UNIMAR}/docs-unimar/templates/planillas-grado-pregrado.pdf`,
          },
          {
            etiqueta: 'Inscripción al Curso Introductorio',
            url: `${URL_UNIMAR}/docs-unimar/templates/Planilla-Inscripcion-Introductorio.pdf`,
          },
        ],
      },
      {
        tipo: 'parrafo',
        texto:
          'En la página oficial también están las planillas de postgrado, el formato de imposición de medalla y otros formularios.',
      },
    ],
    urlOficial: URL_PLANILLAS,
  },

  // ── Apoyo ───────────────────────────────────────────────────────────────
  {
    id: 'becas',
    tipo: 'ficha',
    titulo: 'Becas estudiantiles',
    descripcion: 'Subvenciones trimestrales totales o parciales sobre la matrícula.',
    categoria: 'apoyo',
    icono: 'becas',
    bloques: [
      {
        tipo: 'parrafo',
        texto:
          'Si eres estudiante regular de pregrado y resides en la Isla de Margarita, puedes optar a una subvención trimestral (total o parcial) sobre el costo de tu matrícula.',
      },
      { tipo: 'subtitulo', texto: 'Becas disponibles' },
      {
        tipo: 'lista',
        items: [
          'Beca Aprendizaje: exonera el 70 % de la matrícula. Requiere índice de 16 puntos o más y 15 horas semanales de apoyo administrativo.',
          'Beca por Discapacidad: exonera el 100 %. Requiere índice de 16 puntos o más y cumplir las horas de apoyo y los talleres de formación integral.',
          'Beca Social Aprendizaje: exonera el 100 %. Para bachilleres recién egresados de planteles públicos de Nueva Esparta (10 cupos anuales por concurso, índice de ingreso de 18 puntos o más).',
          'Beca a la Excelencia Académica: exonera el 100 %. Para el mayor índice académico acumulado de cada carrera (mínimo 18 puntos), a partir del 5.º trimestre.',
        ],
      },
      { tipo: 'subtitulo', texto: 'Requisitos generales' },
      {
        tipo: 'lista',
        items: [
          'Ser estudiante regular a partir del 2.º trimestre académico.',
          'Tener un índice académico igual o superior a 16 puntos en el trimestre anterior.',
          'Inscribir la carga académica máxima establecida en el pénsum de tu carrera.',
        ],
      },
      { tipo: 'subtitulo', texto: 'Recaudos' },
      {
        tipo: 'lista',
        items: [
          'Planilla de Solicitud de Beca debidamente llena.',
          'Fotocopia ampliada de la cédula de identidad.',
          'Una fotografía tipo carnet.',
        ],
      },
      {
        tipo: 'parrafo',
        texto:
          'Entrega los recaudos en el Departamento de Bienestar Estudiantil. Una vez evaluadas las postulaciones, contactarán a los seleccionados para una reunión de inducción obligatoria.',
      },
      {
        tipo: 'aviso',
        texto:
          'La beca dura un trimestre y se renueva según tu rendimiento. También existen ayudas económicas de hasta 30 % y descuentos para familiares, clubes y trabajadores.',
      },
      { tipo: 'contactos', items: [BIENESTAR] },
    ],
    urlOficial: URL_BECAS,
  },
  {
    id: 'servicio-comunitario',
    tipo: 'ficha',
    titulo: 'Servicio comunitario',
    descripcion: 'Requisito de grado: 120 horas de servicio a la comunidad.',
    categoria: 'apoyo',
    icono: 'comunitario',
    bloques: [
      {
        tipo: 'parrafo',
        texto:
          'El Servicio Comunitario es una experiencia formativa obligatoria para obtener el título de pregrado. Aplicas tus conocimientos en beneficio de las comunidades.',
      },
      { tipo: 'subtitulo', texto: 'Condiciones' },
      {
        tipo: 'lista',
        items: [
          'Dirigido a estudiantes que hayan cumplido al menos el 50 % de la carga académica de la carrera.',
          'Duración mínima de 120 horas académicas, en un lapso no menor de 3 meses.',
          'Máximo 8 horas por día y mínimo 6 horas por semana.',
          'Se presta preferentemente en el estado Nueva Esparta.',
        ],
      },
      { tipo: 'subtitulo', texto: 'Inscripción' },
      {
        tipo: 'lista',
        items: [
          'Realiza la preinscripción en la oficina del departamento o envía un correo con nombre y apellido, cédula, teléfono, correo institucional, carrera y trimestre.',
          'Asiste a la charla de inducción, que es obligatoria. Si resides fuera de la isla o del país, se transmite en línea.',
        ],
      },
      { tipo: 'aviso', texto: 'La inscripción es gratuita para todos los estudiantes de pregrado.' },
      { tipo: 'contactos', items: [SERVICIO_COMUNITARIO] },
    ],
    urlOficial: URL_COMUNITARIO,
  },

  // ── Recursos ────────────────────────────────────────────────────────────
  {
    id: 'correo-institucional',
    tipo: 'ficha',
    titulo: 'Correo institucional',
    descripcion: 'Cómo obtener y recuperar tu correo @unimar.edu.ve.',
    categoria: 'recursos',
    icono: 'correo',
    bloques: [
      {
        tipo: 'parrafo',
        texto:
          'El correo institucional recibe las notificaciones de la universidad y de las plataformas educativas. También te da acceso a beneficios como la licencia de Office para estudiantes.',
      },
      { tipo: 'subtitulo', texto: 'Para obtenerlo' },
      {
        tipo: 'lista',
        items: [
          'Debes tener hecha la inscripción administrativa y académica (o haber pagado la matrícula del curso, diplomado o taller).',
          'Ingresa a la web de UNIMAR y abre Pagos On Line.',
          'Entra al módulo de registro de datos y pulsa «Registra o actualiza tus datos personales».',
          'Escribe tu cédula y pulsa Buscar para revisar tus datos.',
          'Completa estado civil, correo personal y teléfono, valida el código y guarda.',
          'En pocos minutos recibirás en tu correo personal los datos de acceso.',
          'Inicia sesión desde Gmail y cambia la contraseña por una personal.',
        ],
      },
      {
        tipo: 'aviso',
        texto:
          'Si olvidaste la contraseña, escribe a mailmaster@unimar.edu.ve con tu nombre, apellido y cédula.',
      },
      { tipo: 'contactos', items: [CORREO_MAESTRO] },
    ],
    urlOficial: URL_CORREO,
  },
  {
    id: 'calendario-academico',
    tipo: 'enlace',
    titulo: 'Calendario académico',
    descripcion: 'Fechas oficiales del trimestre en unimar.edu.ve',
    categoria: 'recursos',
    icono: 'calendario',
    url: URL_CALENDARIO,
  },
];
