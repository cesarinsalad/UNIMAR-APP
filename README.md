# UNIMAR Campus

**Vida académica, comunicación institucional y servicios universitarios en una sola aplicación.**

UNIMAR Campus es una aplicación móvil desarrollada para la Universidad de Margarita (UNIMAR) que integra la información académica del estudiante con las noticias, los eventos y los servicios del campus. El proyecto incluye el cliente multiplataforma y un backend propio que centraliza las reglas de negocio, la seguridad y la integración con los sistemas institucionales.

> **Contexto académico.** Proyecto de Tesis de Ingeniería de Sistemas. No es una aplicación oficial de UNIMAR.
>
> **Portafolio y continuidad.** Este repositorio documenta la versión desarrollada y presentada como proyecto académico. Después de la entrega, la universidad podrá continuar su evolución en un fork institucional independiente.

---

## Capturas de la aplicación

_Espacio reservado para incorporar progresivamente una selección de pantallas de la aplicación._

<!--
Sugerencia de galería: Inicio, Clases y notas, Agenda, Editor de comunicados,
Gestión editorial y Mapa del campus.

Guardar las imágenes en `docs/capturas/` y usar, por ejemplo:

<p align="center">
  <img src="docs/capturas/inicio.png" alt="Inicio de UNIMAR Campus" width="30%" />
  <img src="docs/capturas/clases.png" alt="Horario y materias" width="30%" />
  <img src="docs/capturas/mapa.png" alt="Mapa 3D del campus" width="30%" />
</p>
-->

---

## El producto

La información universitaria suele distribuirse entre portales académicos, anuncios, calendarios y canales de comunicación separados. UNIMAR Campus reúne esas experiencias en una interfaz móvil adaptada al contexto de cada persona:

- El estudiante consulta sus clases, calificaciones, pénsum, agenda y avisos desde un mismo lugar.
- Cada decanato puede comunicarse con su comunidad mediante publicaciones segmentadas, avisos directos y eventos.
- La Dirección de Comunicación dispone de un flujo editorial para revisar, publicar y medir el alcance del contenido institucional.
- La administración del sistema gestiona cuentas, perfiles, roles y adscripciones sin intervenir en el flujo editorial.

El resultado no es solamente un lector de información académica: es una plataforma de comunicación universitaria con permisos, audiencias, ciclo de vida editorial, notificaciones y herramientas de uso cotidiano.

## Funcionalidades desarrolladas

### Experiencia académica

- **Horario y próxima clase:** visualización semanal de las materias inscritas, con horarios, aulas y profesores, además de accesos directos a la próxima actividad del día.
- **Materias y calificaciones:** consulta de asignaturas actuales e históricas, notas por evaluación y resultados agrupados por período.
- **Calculadora de notas:** simulación local de calificaciones y ponderaciones para conocer los puntos acumulados sin alterar los datos oficiales.
- **Pénsum académico:** consulta de materias por trimestre, unidades de crédito y relaciones de prelación. Los planes se generan localmente a partir de documentos oficiales versionados.
- **Integración con datos institucionales:** el backend puede consumir la API académica de UNIMAR o utilizar un adaptador mock durante el desarrollo y las demostraciones.

### Noticias y comunicación institucional

- Feed de comunicados con búsqueda, categorías, filtros, portadas y archivos adjuntos.
- Contenido enriquecido mediante un editor visual, sin exigir que el autor escriba Markdown manualmente.
- Asistente de publicación en tres pasos: **Contenido → Detalles → Revisión**.
- Segmentación por decanato y filtros opcionales de carrera, pénsum, trimestre o condición de egresado.
- Ciclo de vida editorial con borradores, solicitud de revisión, aprobación, rechazo con motivo, publicación, programación, archivado y retiro lógico.
- **Avisos de Decanato:** publicaciones directas y restringidas a los estudiantes seleccionados del decanato emisor, con caducidad automática a los 14 días.
- **Alertas urgentes:** mensajes prioritarios emitidos por Dirección de Comunicación, con vigencia, notificación destacada y confirmación de lectura.
- Estadísticas agregadas de audiencia, lecturas e interés, sin exponer la actividad individual de los lectores.

Un comunicado dirigido puede destacarse y notificarse a una audiencia concreta sin dejar de ser legible para la comunidad. Los avisos de decanato, en cambio, restringen también su lectura. Esta distinción forma parte del dominio y se aplica tanto en el cliente como en el backend y la base de datos.

### Agenda y eventos

- Calendario mensual con eventos personales, oficiales, institucionales y feriados.
- Creación y edición de eventos personales; los eventos oficiales se gestionan según el rol y el decanato.
- Participación opcional en eventos globales e incorporación automática de eventos dirigidos al decanato del usuario.
- Detalle de fecha, horario, ubicación, organizador y descripción mediante una presentación adaptada a móvil y web.
- Recordatorios automáticos para eventos incluidos en la agenda.

### Notificaciones

- Bandeja interna con estados de lectura, contador de pendientes y operaciones sobre una o varias notificaciones.
- Notificaciones push mediante Expo, con soporte para múltiples dispositivos por usuario.
- Deep-links que llevan directamente al comunicado, evento o contenido relacionado.
- Avisos originados por publicaciones, rechazos editoriales, eventos, calificaciones, alertas urgentes y recordatorios de cuotas.

### Campus y servicios

- **Mapa interactivo y offline del campus:** modelo 3D propio renderizado con Three.js, vista cenital 2D, rotación, zoom, filtros y búsqueda de aulas o lugares.
- Integración entre el horario y el mapa para localizar el aula de una clase cuando su código está catalogado.
- Directorio de decanatos con autoridades, correos, teléfonos y horarios de atención.
- Guía de servicios académicos con pasos, requisitos, planillas, métodos de pago, becas y enlaces al sitio oficial.
- Centro de ayuda incorporado, con contenido adaptado al rol activo.
- Recordatorios opcionales de cuotas y acceso a los canales externos para completar los trámites.

La aplicación orienta al usuario, pero no presenta como propios los trámites o pagos que deben realizarse en los canales oficiales de la universidad.

### Identidad y administración

- Autenticación institucional mediante un servicio intercambiable y emisión de JWT propio del backend.
- Cuentas con múltiples perfiles y cambio de perfil sin cerrar sesión.
- Navegación y capacidades adaptadas al rol activo.
- Bloqueo biométrico opcional en dispositivos compatibles, con protección del token mediante almacenamiento seguro.
- Consola de administración para crear y editar usuarios, asignar perfiles y consultar la distribución de roles.
- Separación explícita entre administración editorial y administración del sistema.

## Roles y responsabilidades

| Rol | Experiencia principal |
| --- | --- |
| **Estudiante** | Clases, notas, calculadora, pénsum, agenda, noticias, mapa, servicios y notificaciones. |
| **Comunicador** | Gestión editorial de su decanato, avisos directos, eventos oficiales y estadísticas dentro de su ámbito. |
| **Dirección de Comunicación (`ADMIN`)** | Revisión y publicación institucional, audiencias globales, eventos, alertas urgentes y supervisión editorial. |
| **Administrador del sistema (`ADMIN_SISTEMA`)** | Gestión de usuarios, roles, perfiles y decanatos, sin heredar permisos editoriales. |

El modelo de seguridad también contempla los roles `PROFESOR` y `PERSONAL`; sus experiencias específicas en el cliente quedaron identificadas como trabajo posterior.

---

## Arquitectura

El sistema se organiza alrededor de un **Backend for Frontend (BFF)**. El cliente no accede directamente a la base de datos: la autenticación, la autorización y las reglas de negocio pasan por el backend, mientras que los archivos se gestionan mediante URLs firmadas de almacenamiento.

```mermaid
flowchart LR
    Mobile["Aplicación móvil<br/>React Native + Expo"]
    Web["Cliente web<br/>React Native Web"]

    subgraph BFF["BFF · Express + TypeScript"]
        HTTP["API REST<br/>JWT + validación Zod"]
        Modules["Módulos de dominio<br/>Identidad · Comunicaciones · Notificaciones<br/>Calendario · Académico"]
        Kernel["Shared kernel<br/>RBAC · Unit of Work · Eventos"]
        HTTP --> Modules
        Modules --> Kernel
    end

    DB[("PostgreSQL / Supabase<br/>RLS · ABAC")]
    Storage["Supabase Storage<br/>Portadas y adjuntos"]
    Academic["API académica UNIMAR<br/>Adaptador real o mock"]
    Push["Expo Push API"]

    Mobile -->|"HTTPS / REST"| HTTP
    Web -->|"HTTPS / REST"| HTTP
    Modules --> DB
    Modules --> Storage
    Modules --> Academic
    Modules --> Push
```

### Backend modular

El backend adopta **Desarrollo de Software Basado en Componentes (DSBC)** y **Clean Architecture**. Cada módulo encapsula su dominio, casos de uso, infraestructura y capa HTTP; las dependencias apuntan hacia el dominio y la comunicación entre componentes se realiza mediante contratos públicos y eventos.

Los cinco componentes principales son:

- **Identidad:** autenticación, usuarios, perfiles, roles y administración.
- **Comunicaciones:** comunicados, avisos, alertas, audiencias, adjuntos, lecturas y métricas.
- **Notificaciones:** bandeja, dispositivos, proveedores push y distribución de eventos.
- **Calendario:** eventos, participación y recordatorios.
- **Académico:** integración con la universidad, transformación de datos y caché defensiva.

Esta separación permite probar cada componente de forma aislada y sustituir proveedores externos sin reescribir las reglas de negocio.

### Seguridad en dos niveles

- **RBAC en el BFF:** el rol y el decanato proceden del JWT, nunca de datos enviados por el cliente.
- **ABAC con Row Level Security:** PostgreSQL vuelve a comprobar las reglas de visibilidad y escritura según la identidad y la adscripción del usuario.
- **Unit of Work transaccional:** las solicitudes autenticadas propagan los claims a la conexión de base de datos, de modo que las políticas RLS se aplican dentro de la misma transacción.
- **Privilegios separados:** `ADMIN_SISTEMA` no obtiene permisos editoriales y los datos privados permanecen limitados a sus propietarios.
- **Validación en las fronteras:** esquemas Zod en el backend y validaciones equivalentes en el cliente para detectar errores antes de enviar una solicitud.

La base de datos funciona como una segunda barrera efectiva, no como una dependencia que presupone que todas las solicitudes del backend son legítimas.

### Integración académica y resiliencia

La autenticación y los datos académicos se consumen mediante puertos intercambiables. Durante el desarrollo se utilizan adaptadores mock; la conexión con los servicios reales puede activarse sin modificar el dominio ni la interfaz del cliente.

Las consultas académicas incorporan una caché LRU con tiempo de vida limitado y estrategia **stale-if-error**: si el servicio institucional falla temporalmente, el backend puede responder con la última copia disponible, marcada explícitamente como desactualizada.

### Cliente multiplataforma

El cliente utiliza una organización por funcionalidades, con una capa compartida para acceso HTTP, sesión, notificaciones, navegación y sistema de diseño. React Query gestiona el estado remoto y Zustand el estado local.

La experiencia móvil incorpora bottom sheets nativos, editor enriquecido, navegación por roles, animaciones con alternativa de movimiento reducido y un mapa WebGL embebido. El cliente web comparte gran parte del código y se orienta principalmente a las consolas de gestión y administración, con limitaciones deliberadas respecto de la aplicación móvil.

### Diseño y calidad

- Sistema visual propio basado en Montserrat, tarjetas, jerarquía tipográfica y una paleta institucional consistente.
- Objetivos táctiles accesibles, etiquetas para tecnologías de asistencia y estados de carga mediante skeletons.
- Pruebas unitarias del backend con Vitest y del cliente con Jest.
- Pruebas de integración que verifican las políticas RLS con un rol de base de datos sin bypass.
- Comprobaciones de TypeScript, ESLint y consistencia de los catálogos generados.

El proceso de trabajo se documentó como una adaptación de **RUP** para un proyecto individual, con iteraciones centradas en componentes y entregas verificables.

## Stack tecnológico

| Capa | Tecnologías principales |
| --- | --- |
| Aplicación móvil | React Native, Expo SDK 57, Expo Router, TypeScript |
| Estado y comunicación | TanStack React Query, Zustand, Axios |
| Interfaz y visualización | React Native Reanimated, Three.js, WebView, componentes nativos |
| Backend | Node.js, Express, TypeScript, Zod, JWT |
| Datos y archivos | PostgreSQL, Supabase, Row Level Security, Supabase Storage |
| Notificaciones | Expo Push API y bandeja interna |
| Calidad | Vitest, Jest, ESLint y pruebas de integración RLS |

## Alcance de la versión entregada

- El proyecto corresponde a una **tesis y prototipo funcional**, no a un producto institucional oficialmente desplegado.
- Las integraciones de autenticación y datos académicos admiten servicios reales, pero utilizan mocks cuando la universidad no proporciona sus endpoints.
- Las notificaciones push remotas y los módulos nativos requieren una build de desarrollo o producción; no dependen de Expo Go.
- La versión web no incorpora push ni persistencia segura equivalente a la móvil, y el mapa interactivo permanece en la aplicación nativa.
- Las experiencias específicas de `PROFESOR` y `PERSONAL` quedaron fuera del alcance funcional del cliente entregado.

Estas delimitaciones dejan una base clara para que el fork institucional pueda conectar los servicios reales, completar los roles pendientes y preparar su despliegue sin rehacer la arquitectura principal.

## Documentación técnica

- [Arquitectura del backend](ARCHITECTURE.md)
- [Definición del producto](PRODUCT.md)
- [Sistema de diseño](DESIGN.md)
- [Metodología de desarrollo](docs/metodologia.md)
- [Contrato de API y contexto funcional](docs/onboarding-frontend.md)
- [Verificación de notificaciones](docs/e2e-notificaciones.md)
