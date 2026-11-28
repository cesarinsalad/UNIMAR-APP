import type { TemaAyuda } from '../types';

/** Fecha de última revisión del manual de usuario (ISO YYYY-MM-DD). */
export const REVISADO_EL = '2026-11-24';
export const REVISADO_EL_TEXTO = '24 nov 2026';

export const CATALOGO_AYUDA: readonly TemaAyuda[] = [
  {
    id: 'primeros-pasos',
    titulo: 'Primeros pasos y cuenta',
    descripcion: 'Perfiles, huella o rostro, notificaciones y alertas urgentes.',
    icono: 'cuenta',
    preguntas: [
      {
        id: 'cambiar-perfil',
        pregunta: '¿Cómo cambio de perfil?',
        respuesta:
          'Si tu cuenta tiene más de un perfil (por ejemplo, Estudiante y Comunicador), puedes cambiar entre ellos sin cerrar sesión.',
        pasos: [
          'Abre Perfil.',
          'En Accesos, toca "Cambiar perfil".',
          'Elige el perfil que quieres usar.',
        ],
      },
      {
        id: 'ingreso-biometrico',
        pregunta: '¿Cómo activo el ingreso con huella o rostro?',
        respuesta:
          'Puedes pedir tu huella o rostro cada vez que abras la app para proteger tu cuenta.',
        pasos: [
          'Verifica que tengas huella o rostro configurado en tu teléfono.',
          'Abre Perfil y baja hasta Preferencias.',
          'Activa "Ingreso biométrico" y confirma tu identidad.',
        ],
      },
      {
        id: 'notificaciones-push',
        pregunta: '¿Cómo activo las notificaciones?',
        respuesta:
          'Las notificaciones en tu teléfono funcionan solo en la app móvil (no en la web) y necesitan permisos del sistema.',
        pasos: [
          'Abre Perfil y baja hasta Preferencias.',
          'Activa "Notificaciones push".',
          'Si aparece un error, revisa los permisos de UNIMARapp en los ajustes de tu teléfono y tu conexión a Internet.',
        ],
      },
      {
        id: 'alertas-urgentes',
        pregunta: '¿Qué son las alertas urgentes?',
        respuesta:
          'Son avisos prioritarios de la Dirección de Comunicación, como suspensiones de clases o cambios de última hora. Aparecen al abrir la app y te piden confirmar que los leíste para cerrar el aviso.',
      },
    ],
  },
  {
    id: 'noticias-y-agenda',
    titulo: 'Noticias, Agenda y Campus',
    descripcion: 'Comunicados, eventos, mapa del campus y contactos de decanatos.',
    icono: 'noticias-agenda',
    preguntas: [
      {
        id: 'ver-comunicados',
        pregunta: '¿Dónde veo los comunicados de la universidad?',
        respuesta:
          'En Noticias ves todos los comunicados publicados. Puedes filtrarlos o usar la búsqueda para encontrar publicaciones anteriores.',
      },
      {
        id: 'avisos-en-noticias',
        pregunta: '¿Qué diferencia hay entre un comunicado y un aviso de decanato?',
        respuesta:
          'Los comunicados los ve toda la comunidad universitaria. Los avisos de decanato los envía tu decanato solo para sus estudiantes y desaparecen automáticamente a los 14 días.',
        roles: ['ESTUDIANTE'],
      },
      {
        id: 'usar-agenda',
        pregunta: '¿Qué puedo ver y hacer en la Agenda?',
        respuesta:
          'En Agenda puedes ver el calendario oficial de la universidad, los eventos del campus y de tu decanato, y crear tus propios eventos personales. Toca cualquier evento para ver la hora, el lugar y los detalles.',
      },
      {
        id: 'mapa-campus',
        pregunta: '¿Dónde veo el mapa del campus?',
        respuesta:
          'Toca el ícono de mapa en la barra superior de la app para ubicar edificios y áreas de la universidad.',
      },
      {
        id: 'contactos-decanatos',
        pregunta: '¿Dónde encuentro los correos y teléfonos de los decanatos?',
        respuesta:
          'Abre Perfil y entra en Accesos → "Decanatos". Ahí tienes las autoridades, correos, teléfonos y horarios de cada área.',
      },
    ],
  },
  {
    id: 'clases-y-pensum',
    titulo: 'Clases y Pénsum',
    descripcion: 'Horario, notas, unidades de crédito y prelaciones.',
    icono: 'clases-pensum',
    roles: ['ESTUDIANTE'],
    preguntas: [
      {
        id: 'ver-horario-notas',
        pregunta: '¿Dónde veo mi horario y mis notas?',
        respuesta:
          'En la pestaña Clases encuentras tus materias inscritas, tu horario semanal y las notas cargadas en el período actual.',
      },
      {
        id: 'consultar-pensum',
        pregunta: '¿Cómo reviso el pénsum de mi carrera?',
        respuesta:
          'Muestra tus materias por trimestre, sus unidades de crédito (UC) y las prelaciones.',
        pasos: [
          'Abre Perfil.',
          'En Accesos, toca "Pensum académico".',
          'Si tu carrera tiene varias versiones o menciones, elige el plan que corresponde al año en que ingresaste.',
        ],
      },
    ],
  },
  {
    id: 'tramites-y-cuotas',
    titulo: 'Trámites y Cuotas',
    descripcion: 'Recordatorios de pago y guía de servicios académicos.',
    icono: 'tramites-cuotas',
    roles: ['ESTUDIANTE'],
    preguntas: [
      {
        id: 'recordatorios-cuotas',
        pregunta: '¿Cómo activo los recordatorios de cuotas?',
        respuesta:
          'Te avisan antes del vencimiento de cada cuota trimestral para ayudarte a pagar a tiempo.',
        pasos: [
          'Abre Perfil.',
          'En Accesos, toca "Recordatorios de Cuotas".',
          'Activa o desactiva el aviso según prefieras.',
        ],
      },
      {
        id: 'servicios-academicos',
        pregunta: '¿Puedo hacer trámites o pagos dentro de la app?',
        respuesta:
          'No. Servicios académicos solo te muestra los pasos, requisitos, becas, planillas y métodos de pago. Cada botón te lleva a unimar.edu.ve para completar el trámite.',
      },
    ],
  },
  {
    id: 'publicar-comunicados',
    titulo: 'Publicar comunicados',
    descripcion: 'Cómo redactar, elegir quién lo recibe y enviar a revisión.',
    icono: 'publicar',
    roles: ['COMUNICADOR', 'ADMIN'],
    preguntas: [
      {
        id: 'crear-comunicado',
        pregunta: '¿Cómo creo un comunicado?',
        respuesta:
          'Desde Perfil → Accesos → "Panel de gestión" el asistente te guía en 3 pasos: Contenido, Detalles y Revisión.',
        pasos: [
          'Escribe el texto en Contenido usando la barra de formato.',
          'Elige quién lo recibe y los datos de publicación en Detalles.',
          'Revisa la vista previa y guarda tu borrador.',
        ],
      },
      {
        id: 'segmentacion-audiencia',
        pregunta: '¿Cómo elijo quién recibe el comunicado?',
        respuesta:
          'Puedes enviarlo a todo un decanato, o afinar por carreras, pensums y trimestres (o egresados). Elegir carreras, pensums y trimestres es opcional.',
      },
      {
        id: 'flujo-revision-comunicador',
        pregunta: '¿Qué pasa al enviar un comunicado a revisión?',
        respuesta:
          'Pasa a la Dirección de Comunicación. Si lo aprueban, se publica y notifica a la audiencia; si lo rechazan, recibes un aviso con el motivo para corregirlo y volver a enviarlo.',
        roles: ['COMUNICADOR'],
      },
      {
        id: 'publicacion-directa-admin',
        pregunta: '¿Los comunicados de la Dirección necesitan revisión?',
        respuesta:
          'No. Puedes guardar borradores y publicarlos al momento desde el Panel de gestión, sin esperar revisión.',
        roles: ['ADMIN'],
      },
    ],
  },
  {
    id: 'avisos-de-decanato',
    titulo: 'Avisos de Decanato',
    descripcion: 'Mensajes directos para tus estudiantes con vigencia de 14 días.',
    icono: 'avisos-decanato',
    roles: ['COMUNICADOR'],
    preguntas: [
      {
        id: 'que-es-aviso-decanato',
        pregunta: '¿En qué se diferencia un Aviso de Decanato de un comunicado?',
        respuesta:
          'Solo lo ven los estudiantes de tu decanato (o las carreras, pensums y trimestres que elijas), se publica directo sin revisión de la Dirección y vence automáticamente a los 14 días.',
      },
      {
        id: 'crear-aviso-decanato',
        pregunta: '¿Cómo creo y publico un Aviso de Decanato?',
        respuesta:
          'El tipo se elige al crear la publicación y no se puede cambiar después.',
        pasos: [
          'Abre el Panel de gestión y crea una publicación nueva.',
          'En Detalles, activa "Aviso de Decanato" y elige la audiencia si quieres filtrarla.',
          'Guarda el borrador y publícalo cuando esté listo.',
        ],
      },
    ],
  },
  {
    id: 'revision-eventos-alertas',
    titulo: 'Revisión, eventos y alertas',
    descripcion: 'Aprobar comunicados, eventos oficiales y alertas urgentes.',
    icono: 'direccion',
    roles: ['ADMIN'],
    preguntas: [
      {
        id: 'revisar-comunicados',
        pregunta: '¿Cómo apruebo o rechazo comunicados de decanatos?',
        respuesta:
          'En el Panel de gestión verás los comunicados pendientes de revisión. Puedes aprobarlos para publicarlos al instante o rechazarlos dejando un motivo claro para que el autor los corrija.',
      },
      {
        id: 'gestionar-eventos',
        pregunta: '¿Cómo publico un evento oficial en la Agenda?',
        respuesta:
          'En la sección Eventos del Panel de gestión puedes crear, editar o cancelar eventos oficiales para toda la comunidad o para un decanato específico.',
      },
      {
        id: 'emitir-alerta-urgente',
        pregunta: '¿Cuándo y cómo envío una alerta urgente?',
        respuesta:
          'Úsala solo para avisos críticos que toda la comunidad deba leer y confirmar, como contingencias o cambios de última hora. Se crean y desactivan desde el Panel de gestión.',
      },
      {
        id: 'visibilidad-avisos-decanato',
        pregunta: '¿Por qué no veo los Avisos de Decanato en mi panel?',
        respuesta:
          'Cada decanato maneja sus propios avisos y solo los ven sus estudiantes. La Dirección de Comunicación gestiona únicamente comunicados oficiales, eventos y alertas.',
      },
    ],
  },
];
