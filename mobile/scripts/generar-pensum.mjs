/**
 * Genera `src/features/academico/pensum/datos.generated.ts` a partir de los
 * Markdown oficiales de `assets/pensum/`.
 *
 * Los `.md` son la fuente de verdad (los entrega Control de Estudios); este
 * script los normaliza para que la app no dependa de leer archivos en runtime
 * (Metro no puede importar Markdown crudo ni en nativo ni en web).
 *
 * Uso:
 *   npm run pensum:gen     # reescribe el catálogo generado
 *   npm run pensum:check   # verifica que el catálogo esté al día (CI)
 *
 * Formato de origen: tablas Markdown de 7 columnas
 *   | Código | Unidades Curriculares | HT | HP | THS | UC | Prelaciones |
 * Los trimestres se titulan "Periodo N" o "Primer/Segundo/… Trimestre".
 * Las demás secciones (electivas, seminarios, modalidades de grado,
 * sociohumanística) se conservan como grupos complementarios.
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIR_ORIGEN = join(RAIZ, 'assets', 'pensum');
const ARCHIVO_DESTINO = join(
  RAIZ,
  'src',
  'features',
  'academico',
  'pensum',
  'datos.generated.ts',
);

/**
 * Metadatos que el Markdown no expone de forma fiable (los nombres de archivo
 * llegan con acentos mutilados). `aliasCarrera` conecta el nombre que devuelve
 * el perfil académico con el plan.
 */
const METADATA = {
  'pensum_administraci_n_11_4.md': {
    id: 'administracion-11-4',
    carrera: 'Administración',
    mencion: null,
    version: '11-4',
    aliasCarrera: ['Administración'],
  },
  'pensum_administraci_n_11_5.md': {
    id: 'administracion-11-5',
    carrera: 'Administración',
    mencion: null,
    version: '11-5',
    aliasCarrera: ['Administración'],
  },
  'pensum_comunicaci_n_social_audiovisual_27_0.md': {
    id: 'comunicacion-social-audiovisual-27-0',
    carrera: 'Comunicación Social',
    mencion: 'Audiovisual',
    version: '27-0',
    aliasCarrera: ['Comunicación Social'],
  },
  'pensum_comunicaci_n_social_empresarial_30_0.md': {
    id: 'comunicacion-social-empresarial-30-0',
    carrera: 'Comunicación Social',
    mencion: 'Empresarial',
    version: '30-0',
    aliasCarrera: ['Comunicación Social'],
  },
  'pensum_contadur_a_12_4.md': {
    id: 'contaduria-12-4',
    carrera: 'Contaduría',
    mencion: null,
    version: '12-4',
    aliasCarrera: ['Contaduría', 'Contaduría Pública'],
  },
  'pensum_contadur_a_12_5.md': {
    id: 'contaduria-12-5',
    carrera: 'Contaduría',
    mencion: null,
    version: '12-5',
    aliasCarrera: ['Contaduría', 'Contaduría Pública'],
  },
  'pensum_derecho_09_6.md': {
    id: 'derecho-09-6',
    carrera: 'Derecho',
    mencion: null,
    version: '09-6',
    aliasCarrera: ['Derecho'],
  },
  'pensum_idiomas_modernos_07_a.md': {
    id: 'idiomas-modernos-07-a',
    carrera: 'Idiomas Modernos',
    mencion: null,
    version: '07-A',
    aliasCarrera: ['Idiomas Modernos'],
  },
  'pensum_idiomas_modernos_07_b.md': {
    id: 'idiomas-modernos-07-b',
    carrera: 'Idiomas Modernos',
    mencion: null,
    version: '07-B',
    aliasCarrera: ['Idiomas Modernos'],
  },
  'pensum_ingenier_a_de_sistemas_17_5.md': {
    id: 'ingenieria-de-sistemas-17-5',
    carrera: 'Ingeniería de Sistemas',
    mencion: null,
    version: '17-5',
    aliasCarrera: ['Ingeniería de Sistemas'],
  },
  'pensum_ingenier_a_de_sistemas_17_6.md': {
    id: 'ingenieria-de-sistemas-17-6',
    carrera: 'Ingeniería de Sistemas',
    mencion: null,
    version: '17-6',
    aliasCarrera: ['Ingeniería de Sistemas'],
  },
  'pensum_ingenier_a_industrial_28_0.md': {
    id: 'ingenieria-industrial-28-0',
    carrera: 'Ingeniería Industrial',
    mencion: null,
    version: '28-0',
    aliasCarrera: ['Ingeniería Industrial'],
  },
  'pensum_licenciatura_en_artes_dise_o_gr_fico_15_6.md': {
    id: 'licenciatura-en-artes-diseno-grafico-15-6',
    carrera: 'Licenciatura en Artes',
    mencion: 'Diseño Gráfico',
    version: '15-6',
    aliasCarrera: [
      'Licenciatura en Artes',
      'Artes, mención Diseño Gráfico',
      'Artes',
    ],
  },
  'pensum_licenciatura_en_artes_dise_o_gr_fico_15_7.md': {
    id: 'licenciatura-en-artes-diseno-grafico-15-7',
    carrera: 'Licenciatura en Artes',
    mencion: 'Diseño Gráfico',
    version: '15-7',
    aliasCarrera: [
      'Licenciatura en Artes',
      'Artes, mención Diseño Gráfico',
      'Artes',
    ],
  },
  'pensum_licenciatura_en_educaci_n_integral.md': {
    id: 'licenciatura-en-educacion-integral',
    carrera: 'Licenciatura en Educación Integral',
    mencion: null,
    version: null,
    aliasCarrera: ['Licenciatura en Educación Integral', 'Educación Integral'],
  },
  'pensum_licenciatura_en_turismo.md': {
    id: 'licenciatura-en-turismo',
    carrera: 'Licenciatura en Turismo',
    mencion: null,
    version: null,
    aliasCarrera: ['Licenciatura en Turismo', 'Turismo'],
  },
  'pensum_psicolog_a_intervenci_n_social_26_0.md': {
    id: 'psicologia-intervencion-social-26-0',
    carrera: 'Psicología',
    mencion: 'Intervención Social',
    version: '26-0',
    aliasCarrera: ['Psicología', 'Psicología, mención Intervención Social'],
  },
};

const ORDINALES = {
  primer: 1,
  primero: 1,
  segundo: 2,
  tercer: 3,
  tercero: 3,
  cuarto: 4,
  quinto: 5,
  sexto: 6,
  septimo: 7,
  octavo: 8,
  noveno: 9,
  decimo: 10,
  'decimo primer': 11,
  'decimo primero': 11,
  'decimo segundo': 12,
  'decimo segunda': 12,
};

function normalizarTexto(valor) {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function limpiarCelda(valor) {
  return valor
    .replace(/\*\*/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SEPARADOR = /^:?-{2,}:?$/;

function numero(valor) {
  const limpio = limpiarCelda(valor);
  const n = Number.parseInt(limpio.replace(/[^\d-]/g, ''), 10);
  return Number.isFinite(n) ? n : null;
}

function trimestreDe(titulo) {
  const t = normalizarTexto(titulo);
  const periodo = t.match(/^periodo\s+(\d+)$/);
  if (periodo) return Number(periodo[1]);
  const ordinal = t.match(/^(.+?)\s+trimestre$/);
  if (!ordinal) return null;
  return ORDINALES[ordinal[1]] ?? null;
}

function prelacionesDe(celda) {
  const limpio = limpiarCelda(celda);
  if (!limpio || limpio === '-') return [];
  return limpio
    .split(',')
    .map((parte) => parte.trim())
    .filter(Boolean);
}

function parsearArchivo(archivo) {
  const ruta = join(DIR_ORIGEN, archivo);
  const texto = readFileSync(ruta, 'utf8');
  if (!texto.trim()) throw new Error(`${archivo}: archivo vacío`);

  const lineas = texto.split(/\r?\n/);
  const titulo =
    lineas.find((linea) => linea.startsWith('# '))?.slice(2).trim() ?? '';

  const secciones = [];
  let seccion = null;
  for (const linea of lineas) {
    const encabezado = linea.match(/^##\s+(.+)$/);
    if (encabezado) {
      seccion = { titulo: encabezado[1].trim(), filas: [] };
      secciones.push(seccion);
      continue;
    }
    if (seccion && linea.startsWith('|')) seccion.filas.push(linea);
  }

  const totalUcMatch = texto.match(
    /\*\*TOTAL(?:\s+UC|\s+DE\s+CR[EÉ]DITOS):\s*([\d.]+)/i,
  );
  const totalUc = totalUcMatch
    ? Number.parseInt(totalUcMatch[1].replace(/\./g, ''), 10)
    : null;

  const grupos = [];
  for (const { titulo: tituloSeccion, filas } of secciones) {
    const materias = [];
    let totales = null;

    for (const fila of filas) {
      const celdas = fila
        .split('|')
        .slice(1, -1)
        .map(limpiarCelda);

      if (celdas.length > 0 && celdas.every((c) => SEPARADOR.test(c))) continue;
      if (celdas[0] === 'Código') continue;

      if (celdas[0] === 'TOTALES') {
        const [ht, hp, ths, uc] = [2, 3, 4, 5].map((i) => numero(celdas[i] ?? ''));
        if ([ht, hp, ths, uc].every((n) => n !== null)) {
          totales = { ht, hp, ths, uc };
        }
        continue;
      }

      if (celdas.length < 7) {
        throw new Error(`${archivo}: fila de tabla incompleta → ${fila}`);
      }

      const [codigo, nombre, ht, hp, ths, uc, prelaciones] = celdas;
      if (!nombre) continue;

      materias.push({
        codigo: codigo === '-' || codigo === '' ? null : codigo,
        nombre,
        ht: numero(ht) ?? 0,
        hp: numero(hp) ?? 0,
        ths: numero(ths) ?? 0,
        uc: numero(uc) ?? 0,
        prelaciones: prelacionesDe(prelaciones),
      });
    }

    if (materias.length === 0) continue;

    grupos.push({
      titulo: tituloSeccion,
      trimestre: trimestreDe(tituloSeccion),
      materias,
      totales,
    });
  }

  if (grupos.length === 0) throw new Error(`${archivo}: sin materias`);

  const meta = METADATA[archivo];
  if (!meta) throw new Error(`${archivo}: falta metadata en el script`);

  return {
    ...meta,
    tituloOriginal: titulo,
    totalUc,
    grupos,
  };
}

function serializar(planes) {
  const cuerpo = JSON.stringify(planes, null, 2);
  return `// GENERADO por scripts/generar-pensum.mjs — NO EDITAR A MANO.
// Fuente: mobile/assets/pensum/*.md (Control de Estudios).
// Regenerar: cd mobile && npm run pensum:gen
import type { PlanPensum } from './tipos';

export const PLANES_PENSUM: PlanPensum[] = ${cuerpo};
`;
}

function main() {
  const modoCheck = process.argv.includes('--check');
  const archivos = readdirSync(DIR_ORIGEN)
    .filter((archivo) => archivo.endsWith('.md'))
    .sort();

  const faltantes = archivos.filter((archivo) => !METADATA[archivo]);
  const sobrantes = Object.keys(METADATA).filter(
    (archivo) => !archivos.includes(archivo),
  );
  if (faltantes.length > 0) {
    throw new Error(`Sin metadata en el script: ${faltantes.join(', ')}`);
  }
  if (sobrantes.length > 0) {
    throw new Error(`Metadata apunta a archivos inexistentes: ${sobrantes.join(', ')}`);
  }

  const planes = archivos
    .map(parsearArchivo)
    .sort((a, b) => a.id.localeCompare(b.id));
  const salida = serializar(planes);

  if (modoCheck) {
    if (!existsSync(ARCHIVO_DESTINO)) {
      console.error('Falta datos.generated.ts. Ejecuta npm run pensum:gen.');
      process.exit(1);
    }
    const actual = readFileSync(ARCHIVO_DESTINO, 'utf8');
    if (actual !== salida) {
      console.error('datos.generated.ts está desactualizado. Ejecuta npm run pensum:gen.');
      process.exit(1);
    }
    console.log(`OK: ${planes.length} pénsums al día.`);
    return;
  }

  writeFileSync(ARCHIVO_DESTINO, salida, 'utf8');
  const materias = planes.reduce(
    (n, plan) => n + plan.grupos.reduce((m, grupo) => m + grupo.materias.length, 0),
    0,
  );
  console.log(
    `Generados ${planes.length} pénsums (${materias} materias) en ${ARCHIVO_DESTINO}`,
  );
}

main();
