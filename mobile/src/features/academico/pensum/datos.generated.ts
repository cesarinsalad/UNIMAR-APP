// GENERADO por scripts/generar-pensum.mjs — NO EDITAR A MANO.
// Fuente: mobile/assets/pensum/*.md (Control de Estudios).
// Regenerar: cd mobile && npm run pensum:gen
import type { PlanPensum } from './tipos';

export const PLANES_PENSUM: PlanPensum[] = [
  {
    "id": "administracion-11-4",
    "carrera": "Administración",
    "mencion": null,
    "version": "11-4",
    "aliasCarrera": [
      "Administración"
    ],
    "tituloOriginal": "PENSUM: ADMINISTRACIÓN (TRIM) 11-4",
    "totalUc": 178,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102160",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FC0104360",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GL0104360",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IM0104360",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104360",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TE0104360",
            "nombre": "TÉCNICAS DE ESTUDIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AS0204360",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CI0204390",
            "nombre": "CONTABILIDAD I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ICE0204390",
            "nombre": "INTRODUCCIÓN A LAS CIENCIAS ECONÓMICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IR0204360",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MTI0204390",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IM0104360"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "A10303290",
            "nombre": "ADMINISTRACIÓN I",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "C20304390",
            "nombre": "CONTABILIDAD II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CI0204390"
            ]
          },
          {
            "codigo": "M20304390",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTI0204390"
            ]
          },
          {
            "codigo": "MI0304390",
            "nombre": "MICROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ICE0204390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 9,
          "ths": 18,
          "uc": 13
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "ADM0403290",
            "nombre": "ADMINISTRACIÓN II",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "A10303290"
            ]
          },
          {
            "codigo": "CON0404390",
            "nombre": "CONTABILIDAD III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "C20304390"
            ]
          },
          {
            "codigo": "DDD0402260",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "EST0404390",
            "nombre": "ESTADÍSTICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "M20304390"
            ]
          },
          {
            "codigo": "MAC0404390",
            "nombre": "MACROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MI0304390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 9,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "CON0504390",
            "nombre": "CONTABILIDAD IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0404390"
            ]
          },
          {
            "codigo": "COO0504390",
            "nombre": "COMPORTAMIENTO ORGANIZACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADM0403290"
            ]
          },
          {
            "codigo": "EST0504390",
            "nombre": "ESTADÍSTICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0404390"
            ]
          },
          {
            "codigo": "MTF0504390",
            "nombre": "MATEMÁTICA FINANCIERA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "M20304390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 8,
          "ths": 18,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "CDC0604390",
            "nombre": "CONTABILIDAD DE COSTOS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0504390"
            ]
          },
          {
            "codigo": "DME0603290",
            "nombre": "DERECHO MERCANTIL",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "50 U.C."
            ]
          },
          {
            "codigo": "EST0604390",
            "nombre": "ESTADÍSTICA III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0504390"
            ]
          },
          {
            "codigo": "MTF0604390",
            "nombre": "MATEMÁTICA FINANCIERA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTF0504390"
            ]
          },
          {
            "codigo": "OYM0604310",
            "nombre": "ORGANIZACIÓN Y MÉTODOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COO0504390"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 10,
          "ths": 19,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "DLA0704390",
            "nombre": "DERECHO LABORAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "73 U.C."
            ]
          },
          {
            "codigo": "FIN0704390",
            "nombre": "FINANZAS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0504390"
            ]
          },
          {
            "codigo": "ICC0702290",
            "nombre": "INTRODUCCIÓN AL CONOCIMIENTO CIENTÍFICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "TE0104360"
            ]
          },
          {
            "codigo": "IDO0705390",
            "nombre": "INVESTIGACIÓN DE OPERACIONES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "EST0604390"
            ]
          },
          {
            "codigo": "ING0704390",
            "nombre": "INGLÉS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 9,
          "ths": 19,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "API0804390",
            "nombre": "AJUSTE POR INFLACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0504390"
            ]
          },
          {
            "codigo": "FDM0804310",
            "nombre": "FUNDAMENTOS DE MERCADEO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "87 U.C."
            ]
          },
          {
            "codigo": "FIN0804390",
            "nombre": "FINANZAS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704390"
            ]
          },
          {
            "codigo": "GCH0803310",
            "nombre": "GESTIÓN DE CAPITAL HUMANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COO0504390"
            ]
          },
          {
            "codigo": "ING0804390",
            "nombre": "INGLÉS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0704390"
            ]
          },
          {
            "codigo": "PDI0804310",
            "nombre": "PROCESOS DE INTEGRACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAC0404390"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 12,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "AEF0904390",
            "nombre": "ANÁLISIS DE ESTADOS FINANCIEROS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0804390"
            ]
          },
          {
            "codigo": "BYS0904390",
            "nombre": "BANCA Y SEGUROS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704390",
              "MTF0604390"
            ]
          },
          {
            "codigo": "IDM0904310",
            "nombre": "INVESTIGACIÓN DE MERCADOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0604390",
              "FDM0804310"
            ]
          },
          {
            "codigo": "LFV0902290",
            "nombre": "LEGISLACIÓN FISCAL VENEZOLANA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "100 U.C.",
              "CON0504390"
            ]
          },
          {
            "codigo": "MDI0904390",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0504390",
              "ICC0702290"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 8,
          "ths": 18,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "EMP1004310",
            "nombre": "EMPRENDIMIENTO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DME0603290",
              "IDM0904310"
            ]
          },
          {
            "codigo": "ISR1004390",
            "nombre": "IMPUESTO SOBRE LA RENTA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LFV0902290"
            ]
          },
          {
            "codigo": "PES1004310",
            "nombre": "PLANIFICACIÓN ESTRATÉGICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C.",
              "ADM0403290"
            ]
          },
          {
            "codigo": "PRE1004390",
            "nombre": "PRESUPUESTO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SEMINARIO (MODALIDADES DE GRADO)",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 11,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "ADV1104310",
            "nombre": "ADMINISTRACIÓN DE VENTAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IDM0904310"
            ]
          },
          {
            "codigo": "FEP1104310",
            "nombre": "FORMULACIÓN Y EVALUACIÓN DE PROYECTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0804390"
            ]
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SEMI01"
            ]
          },
          {
            "codigo": "PRE1104390",
            "nombre": "PRESUPUESTO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PRE1004390"
            ]
          },
          {
            "codigo": "SIP1104310",
            "nombre": "SISTEMAS DE INFORMACIÓN Y PROCESOS GERENCIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C.",
              "EST0404390"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "APT1204310",
            "nombre": "ANÁLISIS DE PROBLEMAS Y TOMA DE DECISIONES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PES1004310"
            ]
          },
          {
            "codigo": "EDP1203390",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "133 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MODGR01"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 8,
          "ths": 17,
          "uc": 12
        }
      },
      {
        "titulo": "Otras Unidades Curriculares",
        "trimestre": null,
        "materias": [
          {
            "codigo": "CEL1004300",
            "nombre": "COMERCIO ELECTRÓNICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "133 U.C."
            ]
          },
          {
            "codigo": "MRS1204300",
            "nombre": "MARKETING DE REDES SOCIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "166 U.C."
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Seminario (Modalidades de Grado)",
        "trimestre": null,
        "materias": [
          {
            "codigo": "SMF1003310",
            "nombre": "SEMINARIO METODOLÓGICO DE PROYECTO FACTIBLE (EMPRENDIMIENTO)",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMI1003310",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMP1003310",
            "nombre": "SEMINARIO METODOLÓGICO DE PASANTÍA",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado I",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1106310",
            "nombre": "PROYECTO FACTIBLE I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMF1003310"
            ]
          },
          {
            "codigo": "MGI1106310",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1003310"
            ]
          },
          {
            "codigo": "MGP1106310",
            "nombre": "PASANTÍA I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMP1003310"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado II",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1206310",
            "nombre": "PROYECTO FACTIBLE II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGF1106310"
            ]
          },
          {
            "codigo": "MGI1206310",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGI1106310"
            ]
          },
          {
            "codigo": "MGP1206310",
            "nombre": "PASANTÍA II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGP1106310"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "DPL0302260",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402260",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502260",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTC0302260",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402260",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPC0502260",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AAD1004390",
            "nombre": "AUDITORÍA ADMINISTRATIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "AFO1204390",
            "nombre": "AUDITORÍA FORENSE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "CCR1204390",
            "nombre": "CONTABILIZACIÓN DE CRIPTOACTIVOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "COE1004390",
            "nombre": "COACHING EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "FPU1004390",
            "nombre": "FINANZAS PÚBLICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "GDS1204390",
            "nombre": "GERENCIA DE SERVICIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "LOR1204390",
            "nombre": "LIDERAZGO ORGANIZACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "PYM1004390",
            "nombre": "PUBLICIDAD Y MERCADEO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "RSE1204390",
            "nombre": "RESPONSABILIDAD SOCIAL EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "TPT1204390",
            "nombre": "TEORÍA Y PRÁCTICA TRIBUTARIA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "administracion-11-5",
    "carrera": "Administración",
    "mencion": null,
    "version": "11-5",
    "aliasCarrera": [
      "Administración"
    ],
    "tituloOriginal": "PENSUM: ADMINISTRACIÓN (TRIM) 11-5",
    "totalUc": 198,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ICA0104311",
            "nombre": "INTRODUCCIÓN A LAS CIENCIAS ECONÓMICAS, ADMINISTRATIVAS Y CONTABLES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "ADM0204311",
            "nombre": "ADMINISTRACIÓN I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ICA0104311"
            ]
          },
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CON0205312",
            "nombre": "CONTABILIDAD I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ICA0104311"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INI0204311",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAT0205310",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "ADM0304311",
            "nombre": "ADMINISTRACIÓN II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADM0204311"
            ]
          },
          {
            "codigo": "CON0305312",
            "nombre": "CONTABILIDAD II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CON0205312"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FUD0302210",
            "nombre": "FUNDAMENTOS DEL DERECHO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "INI0304311",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0204311"
            ]
          },
          {
            "codigo": "MAT0305310",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0205310"
            ]
          },
          {
            "codigo": "MIC0304310",
            "nombre": "MICROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ICA0104311"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 12,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "CON0404312",
            "nombre": "CONTABILIDAD III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0305312"
            ]
          },
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DEM0403210",
            "nombre": "DERECHO MERCANTIL",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "FUD0302210"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESP0405310",
            "nombre": "ESTADÍSTICA Y PROBABILIDADES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0305310"
            ]
          },
          {
            "codigo": "MAC0404310",
            "nombre": "MACROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MIC0304310"
            ]
          },
          {
            "codigo": "MAF0404310",
            "nombre": "MATEMÁTICA FINANCIERA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0305310"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 11,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "BAS0504310",
            "nombre": "BANCA Y SEGURO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAC0404310"
            ]
          },
          {
            "codigo": "CON0504312",
            "nombre": "CONTABILIDAD IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0404312"
            ]
          },
          {
            "codigo": "COO0504311",
            "nombre": "COMPORTAMIENTO ORGANIZACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADM0304311"
            ]
          },
          {
            "codigo": "DEL0504210",
            "nombre": "DERECHO LABORAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DEM0403210"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESA0505310",
            "nombre": "ESTADÍSTICA APLICADA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ESP0405310"
            ]
          },
          {
            "codigo": "MAF0504310",
            "nombre": "MATEMÁTICA FINANCIERA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAF0404310"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 14,
          "ths": 27,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "ADP0604211",
            "nombre": "ADMINISTRACIÓN PÚBLICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ADM0304311"
            ]
          },
          {
            "codigo": "COC0605312",
            "nombre": "CONTABILIDAD DE COSTOS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CON0504312"
            ]
          },
          {
            "codigo": "FUM0604311",
            "nombre": "FUNDAMENTOS DE MERCADO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAC0404310"
            ]
          },
          {
            "codigo": "GCH0604311",
            "nombre": "GESTIÓN DEL CAPITAL HUMANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COO0504311"
            ]
          },
          {
            "codigo": "INO0604311",
            "nombre": "INVESTIGACIÓN DE OPERACIONES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESA0505310"
            ]
          },
          {
            "codigo": "NIA0604312",
            "nombre": "NORMAS INTERNACIONALES DE INFORMACIÓN FINANCIERAS APLICADAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0504312"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 14,
          "ths": 25,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "AJI0704312",
            "nombre": "AJUSTE POR INFLACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COC0605312"
            ]
          },
          {
            "codigo": "COG0704311",
            "nombre": "CONTABILIDAD GERENCIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COC0605312"
            ]
          },
          {
            "codigo": "FIN0704310",
            "nombre": "FINANZAS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAF0504310"
            ]
          },
          {
            "codigo": "INM0704311",
            "nombre": "INVESTIGACIÓN DE MERCADOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FUM0604311"
            ]
          },
          {
            "codigo": "LEF0704210",
            "nombre": "LEGISLACIÓN FISCAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ADP0604211"
            ]
          },
          {
            "codigo": "ORM0704311",
            "nombre": "ORGANIZACIÓN Y MÉTODOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COO0504311"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 13,
          "ths": 24,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "ADV0804311",
            "nombre": "ADMINISTRACIÓN DE VENTAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INM0704311"
            ]
          },
          {
            "codigo": "FIN0804310",
            "nombre": "FINANZAS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704310"
            ]
          },
          {
            "codigo": "FIP0804311",
            "nombre": "FINANZAS PÚBLICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADP0604211"
            ]
          },
          {
            "codigo": "ISR0804312",
            "nombre": "IMPUESTO SOBRE LA RENTA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LEF0704210"
            ]
          },
          {
            "codigo": "PGE0804311",
            "nombre": "PLANIFICACIÓN Y GERENCIA ESTRATÉGICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADM0304311"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "AEF0904312",
            "nombre": "ANÁLISIS DE ESTADOS FINANCIEROS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0804310"
            ]
          },
          {
            "codigo": "EMP0904311",
            "nombre": "EMPRENDIMIENTO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADV0804311"
            ]
          },
          {
            "codigo": "MEI0904311",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "126 U.C.",
              "ESA0505310"
            ]
          },
          {
            "codigo": "PRC0904311",
            "nombre": "PRESUPUESTO CORPORATIVO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SPG0904311",
            "nombre": "SISTEMAS DE INFORMACIÓN Y PROCESOS GERENCIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESA0505310"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "ATD1004311",
            "nombre": "ANÁLISIS DE PROBLEMAS Y TOMA DE DECISIONES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AEF0904312"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FEP1004311",
            "nombre": "FORMULACIÓN Y EVALUACIÓN DE PROYECTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PGE0804311"
            ]
          },
          {
            "codigo": "PRP1007411",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "144 U.C."
            ]
          },
          {
            "codigo": "SMI1004311",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904311"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 14,
          "ths": 23,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "ADO1104311",
            "nombre": "ADMINISTRACIÓN DE OPERACIONES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "SPG0904311"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PRP1104311",
            "nombre": "PRESUPUESTO PÚBLICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIP0804311"
            ]
          },
          {
            "codigo": "RSE1104311",
            "nombre": "RESPONSABILIDAD SOCIAL EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EMP0904311"
            ]
          },
          {
            "codigo": "TRI1106311",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004311"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EDP1203311",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TRI1206411",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106311"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 6,
          "ths": 13,
          "uc": 10
        }
      },
      {
        "titulo": "Electiva Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva Profesional",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AUD1004310",
            "nombre": "AUDITORÍA ADMINISTRATIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "127 U.C."
            ]
          },
          {
            "codigo": "COE1004310",
            "nombre": "COACHING EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "127 U.C."
            ]
          },
          {
            "codigo": "COE1104310",
            "nombre": "COMERCIO ELECTRÓNICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "142 U.C."
            ]
          },
          {
            "codigo": "COE1204310",
            "nombre": "COMERCIO EXTERIOR",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": "GES1104310",
            "nombre": "GERENCIA DE SERVICIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "142 U.C."
            ]
          },
          {
            "codigo": "LOR1104311",
            "nombre": "LIDERAZGO ORGANIZACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "142 U.C."
            ]
          },
          {
            "codigo": "PUM1004311",
            "nombre": "PUBLICIDAD Y MERCADEO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "127 U.C."
            ]
          },
          {
            "codigo": "TPT1204310",
            "nombre": "TEORÍA Y PRÁCTICA TRIBUTARIA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "comunicacion-social-audiovisual-27-0",
    "carrera": "Comunicación Social",
    "mencion": "Audiovisual",
    "version": "27-0",
    "aliasCarrera": [
      "Comunicación Social"
    ],
    "tituloOriginal": "PENSUM: COMUNICACIÓN SOCIAL, MENCIÓN AUDIOVISUAL 27-0",
    "totalUc": 201,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "CEL0104300",
            "nombre": "COMPRENSIÓN Y EXPRESIÓN LINGÜÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ICC0103337",
            "nombre": "INTRODUCCIÓN A LA CIENCIA DE LA COMUNICACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ARC0203337",
            "nombre": "ARTE Y COMUNICACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HIC0203337",
            "nombre": "HISTORIA DE LA COMUNICACIÓN I",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "ICC0103337"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INF0205337",
            "nombre": "INFORMÁTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ITI0104300"
            ]
          },
          {
            "codigo": "TAR0205337",
            "nombre": "TALLER DE REDACCIÓN I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CEL0104300"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 10,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HCA0304337",
            "nombre": "HISTORIA CONTEMPORÁNEA DE AMÉRICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HIC0303337",
            "nombre": "HISTORIA DE LA COMUNICACIÓN II",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "HIC0203337"
            ]
          },
          {
            "codigo": "INI0304337",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PSC0303237",
            "nombre": "PSICOLOGÍA DE LA COMUNICACIÓN",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "ARC0203337"
            ]
          },
          {
            "codigo": "TAR0305337",
            "nombre": "TALLER DE REDACCIÓN II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TAR0205337"
            ]
          },
          {
            "codigo": "TEC0305337",
            "nombre": "TECNOLOGÍA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INF0205337"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 12,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "AGC0405337",
            "nombre": "ARTES GRÁFICAS Y COMUNICACIÓN",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PSC0303237"
            ]
          },
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HCV0404337",
            "nombre": "HISTORIA CONTEMPORÁNEA DE VENEZUELA EN LOS MEDIOS DE COMUNICACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "HCA0304337"
            ]
          },
          {
            "codigo": "INI0404337",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304337"
            ]
          },
          {
            "codigo": "TEO0405337",
            "nombre": "TALLER DE EXPRESIÓN ORAL I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TAR0305337"
            ]
          },
          {
            "codigo": "TIC0403237",
            "nombre": "TEORÍA DE LA INFORMACIÓN Y LA COMUNICACIÓN",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "TEC0305337"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "INI0504337",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0404337"
            ]
          },
          {
            "codigo": "MAC0503237",
            "nombre": "MANEJO DE CRISIS",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "TIC0403237"
            ]
          },
          {
            "codigo": "PER0504337",
            "nombre": "PERIODISMO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "RAD0504337",
            "nombre": "RADIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "56 U.C."
            ]
          },
          {
            "codigo": "SEM0504337",
            "nombre": "SEMIÓTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "56 U.C."
            ]
          },
          {
            "codigo": "TEO0505337",
            "nombre": "TALLER DE EXPRESIÓN ORAL II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TEO0405337"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 13,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "FOT0605337",
            "nombre": "FOTOGRAFÍA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "LCV0605337",
            "nombre": "LENGUAJE Y COMUNICACIÓN VISUAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TEO0505337"
            ]
          },
          {
            "codigo": "PER0604337",
            "nombre": "PERIODISMO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PER0504337"
            ]
          },
          {
            "codigo": "TEI0604337",
            "nombre": "TEORÍA DE LA IMAGEN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEL0604337",
            "nombre": "TELEVISIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "74 U.C."
            ]
          },
          {
            "codigo": "TOP0604337",
            "nombre": "TEORÍA DE LA OPINIÓN PÚBLICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAC0503237"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "COD0703337",
            "nombre": "COMUNICACIÓN Y DESARROLLO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "93 U.C.",
              "TOP0604337"
            ]
          },
          {
            "codigo": "ESC0705337",
            "nombre": "ESTRATEGIAS COMUNICACIONALES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAC0503237"
            ]
          },
          {
            "codigo": "FOT0705337",
            "nombre": "FOTOGRAFÍA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FOT0605337"
            ]
          },
          {
            "codigo": "PER0704337",
            "nombre": "PERIODISMO III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PER0604337"
            ]
          },
          {
            "codigo": "SPC0703337",
            "nombre": "SOCIO POLÍTICA DE LA COMUNICACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TPA0704337",
            "nombre": "TEORÍA Y PRÁCTICA DE LA ARGUMENTACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LCV0605337"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 10,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "APC0804337",
            "nombre": "ADMINISTRACIÓN Y GERENCIA DE PROYECTOS COMUNICACIONALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESC0705337"
            ]
          },
          {
            "codigo": "CIN0804337",
            "nombre": "CINE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "COI0803337",
            "nombre": "COMUNICACIÓN INTERNACIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "COD0703337"
            ]
          },
          {
            "codigo": "ESG0804337",
            "nombre": "ESTADÍSTICA GENERAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAD0804337",
            "nombre": "MARKETING DIGITAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "REP0805337",
            "nombre": "RELACIONES PÚBLICAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 11,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "DPT0905237",
            "nombre": "DIRECCIÓN Y PRODUCCIÓN DE TELEVISIÓN",
            "ht": 1,
            "hp": 4,
            "ths": 5,
            "uc": 2,
            "prelaciones": [
              "APC0804337"
            ]
          },
          {
            "codigo": "GMA0904337",
            "nombre": "GERENCIA DE MEDIOS AUDIOVISUALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COI0803337"
            ]
          },
          {
            "codigo": "GUI0904237",
            "nombre": "GUIONES I",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "REP0805337"
            ]
          },
          {
            "codigo": "MEI0904337",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESG0804337"
            ]
          },
          {
            "codigo": "NEM0903337",
            "nombre": "NEUROMARKETING",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MAD0804337"
            ]
          },
          {
            "codigo": "PAV0904337",
            "nombre": "DIRECCIÓN Y PRODUCCIÓN AUDIOVISUAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CIN0804337"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 13,
          "ths": 24,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "DPC1005237",
            "nombre": "DIRECCIÓN Y PRODUCCIÓN CINEMATOGRÁFICA",
            "ht": 1,
            "hp": 4,
            "ths": 5,
            "uc": 2,
            "prelaciones": [
              "DPT0905237"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GUI1004237",
            "nombre": "GUIONES II",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "GUI0904237"
            ]
          },
          {
            "codigo": "PRP1007437",
            "nombre": "PRÁCTICA PROFESIONAL I",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "141 U.C."
            ]
          },
          {
            "codigo": "SMI1004337",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904337"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 17,
          "ths": 24,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "DOC1104237",
            "nombre": "DOCUMENTALES",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "PRP1007437"
            ]
          },
          {
            "codigo": "EDI1105237",
            "nombre": "EDICIÓN",
            "ht": 1,
            "hp": 4,
            "ths": 5,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PRP1106437",
            "nombre": "PRÁCTICA PROFESIONAL II",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "PRP1007437"
            ]
          },
          {
            "codigo": "TRI1106337",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004337"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 19,
          "ths": 26,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EDP1203337",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TRI1206437",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106337"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 6,
          "ths": 13,
          "uc": 10
        }
      },
      {
        "titulo": "Electiva Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva Profesional",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AND1104337",
            "nombre": "ANÁLISIS DEL DISCURSO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "164 U.C."
            ]
          },
          {
            "codigo": "ANF1004337",
            "nombre": "ANÁLISIS FÍLMICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "147 U.C."
            ]
          },
          {
            "codigo": "CRS1004337",
            "nombre": "COMUNICACIÓN Y REDES SOCIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "147 U.C."
            ]
          },
          {
            "codigo": "FOD1104337",
            "nombre": "FOTOGRAFÍA DIGITAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "164 U.C."
            ]
          },
          {
            "codigo": "ILU1204337",
            "nombre": "ILUMINACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "179 U.C."
            ]
          },
          {
            "codigo": "LEC1004337",
            "nombre": "LENGUAJE CINEMATOGRÁFICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "147 U.C."
            ]
          },
          {
            "codigo": "MAF1104337",
            "nombre": "MANEJO DE FUENTES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "164 U.C."
            ]
          },
          {
            "codigo": "PED1204338",
            "nombre": "PERIODISMO DEPORTIVO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "179 U.C."
            ]
          },
          {
            "codigo": "PEI1104338",
            "nombre": "PERIODISMO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "164 U.C."
            ]
          },
          {
            "codigo": "PUB1204337",
            "nombre": "PUBLICIDAD",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "179 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "comunicacion-social-empresarial-30-0",
    "carrera": "Comunicación Social",
    "mencion": "Empresarial",
    "version": "30-0",
    "aliasCarrera": [
      "Comunicación Social"
    ],
    "tituloOriginal": "PENSUM: COMUNICACIÓN SOCIAL, MENCIÓN EMPRESARIAL 30-0",
    "totalUc": 200,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "CEL0104300",
            "nombre": "COMPRENSIÓN Y EXPRESIÓN LINGÜÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ICC0103337",
            "nombre": "INTRODUCCIÓN A LA CIENCIA DE LA COMUNICACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ARC0203337",
            "nombre": "ARTE Y COMUNICACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HIC0203337",
            "nombre": "HISTORIA DE LA COMUNICACIÓN I",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "ICC0103337"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INF0205337",
            "nombre": "INFORMÁTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ITI0104300"
            ]
          },
          {
            "codigo": "TAR0205337",
            "nombre": "TALLER DE REDACCIÓN I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CEL0104300"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 10,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HCA0304337",
            "nombre": "HISTORIA CONTEMPORÁNEA DE AMÉRICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HIC0303337",
            "nombre": "HISTORIA DE LA COMUNICACIÓN II",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "HIC0203337"
            ]
          },
          {
            "codigo": "INI0304337",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PSC0303237",
            "nombre": "PSICOLOGÍA DE LA COMUNICACIÓN",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "ARC0203337"
            ]
          },
          {
            "codigo": "TAR0305337",
            "nombre": "TALLER DE REDACCIÓN II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TAR0205337"
            ]
          },
          {
            "codigo": "TEC0305337",
            "nombre": "TECNOLOGÍA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INF0205337"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 12,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "AGC0405337",
            "nombre": "ARTES GRÁFICAS Y COMUNICACIÓN",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PSC0303237"
            ]
          },
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HCV0404337",
            "nombre": "HISTORIA CONTEMPORÁNEA DE VENEZUELA EN LOS MEDIOS DE COMUNICACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "HCA0304337"
            ]
          },
          {
            "codigo": "INI0404337",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304337"
            ]
          },
          {
            "codigo": "TEO0405337",
            "nombre": "TALLER DE EXPRESIÓN ORAL I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TAR0305337"
            ]
          },
          {
            "codigo": "TIC0403237",
            "nombre": "TEORÍA DE LA INFORMACIÓN Y LA COMUNICACIÓN",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "TEC0305337"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "INI0504337",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0404337"
            ]
          },
          {
            "codigo": "MAC0503237",
            "nombre": "MANEJO DE CRISIS",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "TIC0403237"
            ]
          },
          {
            "codigo": "PER0504337",
            "nombre": "PERIODISMO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "RAD0504337",
            "nombre": "RADIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "56 U.C."
            ]
          },
          {
            "codigo": "SEM0504337",
            "nombre": "SEMIÓTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "56 U.C."
            ]
          },
          {
            "codigo": "TEO0505337",
            "nombre": "TALLER DE EXPRESIÓN ORAL II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TEO0405337"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 13,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "FOT0605337",
            "nombre": "FOTOGRAFÍA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "LCV0605337",
            "nombre": "LENGUAJE Y COMUNICACIÓN VISUAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TEO0505337"
            ]
          },
          {
            "codigo": "PER0604337",
            "nombre": "PERIODISMO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PER0504337"
            ]
          },
          {
            "codigo": "TEL0604337",
            "nombre": "TELEVISIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "74 U.C."
            ]
          },
          {
            "codigo": "TOP0604337",
            "nombre": "TEORÍA DE LA OPINIÓN PÚBLICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAC0503237"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "COD0703337",
            "nombre": "COMUNICACIÓN Y DESARROLLO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "93 U.C.",
              "TOP0604337"
            ]
          },
          {
            "codigo": "ESC0705337",
            "nombre": "ESTRATEGIAS COMUNICACIONALES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAC0503237"
            ]
          },
          {
            "codigo": "FOT0705337",
            "nombre": "FOTOGRAFÍA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FOT0605337"
            ]
          },
          {
            "codigo": "PER0704337",
            "nombre": "PERIODISMO III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PER0604337"
            ]
          },
          {
            "codigo": "SPC0703337",
            "nombre": "SOCIO POLÍTICA DE LA COMUNICACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TPA0704337",
            "nombre": "TEORÍA Y PRÁCTICA DE LA ARGUMENTACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LCV0605337"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 10,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "CIN0804337",
            "nombre": "CINE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "COI0803337",
            "nombre": "COMUNICACIÓN INTERNACIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "COD0703337"
            ]
          },
          {
            "codigo": "ESG0804337",
            "nombre": "ESTADÍSTICA GENERAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAD0804337",
            "nombre": "MARKETING DIGITAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "REP0805337",
            "nombre": "RELACIONES PÚBLICAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 9,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "ADE0904338",
            "nombre": "ADMINISTRACIÓN EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CSO0903338",
            "nombre": "COMUNICACIÓN SOCIAL EN LAS ORGANIZACIONES",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "COI0803337"
            ]
          },
          {
            "codigo": "MEI0904337",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESG0804337"
            ]
          },
          {
            "codigo": "NEM0903337",
            "nombre": "NEUROMARKETING",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MAD0804337"
            ]
          },
          {
            "codigo": "RSE0904338",
            "nombre": "RESPONSABILIDAD SOCIAL EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "REP0805337"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 6,
          "ths": 18,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "DIC1004338",
            "nombre": "DIAGNÓSTICO DE COMUNICACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CSO0903338"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GEC1004338",
            "nombre": "GERENCIA EMPRESARIAL Y COMUNICACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADE0904338",
              "RSE0904338"
            ]
          },
          {
            "codigo": "PRP1007438",
            "nombre": "PRÁCTICA PROFESIONAL I",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "141 U.C."
            ]
          },
          {
            "codigo": "SMI1004337",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904337"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 14,
          "ths": 23,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PLE1104238",
            "nombre": "PLANIFICACIÓN DE EVENTOS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DIC1004338"
            ]
          },
          {
            "codigo": "PRP1107438",
            "nombre": "PRÁCTICA PROFESIONAL II",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "PRP1007438"
            ]
          },
          {
            "codigo": "TLC1105338",
            "nombre": "TALLER DE LIDERAZGO Y CONSULTORÍA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "GEC1004338"
            ]
          },
          {
            "codigo": "TRI1106338",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004337"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 18,
          "ths": 26,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EDP1204338",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "172 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE1204338",
            "nombre": "TALLER DE EVALUACIÓN DEL ENTORNO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PLE1104238"
            ]
          },
          {
            "codigo": "TRI1206438",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106338"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 10,
          "ths": 18,
          "uc": 13
        }
      },
      {
        "titulo": "Electiva Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva Profesional",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AND1104337",
            "nombre": "ANÁLISIS DEL DISCURSO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CPM1004338",
            "nombre": "CULTURA Y POST-MODERNIDAD",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "141 U.C."
            ]
          },
          {
            "codigo": "CSR1004338",
            "nombre": "EL COMUNICADOR SOCIAL FRENTE A LA RESPONSABILIDAD SOCIAL CORPORATIVA EN TIEMPO DE CRISIS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "141 U.C."
            ]
          },
          {
            "codigo": "LEC1004337",
            "nombre": "LENGUAJE CINEMATOGRÁFICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PED1204338",
            "nombre": "PERIODISMO DEPORTIVO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "172 U.C."
            ]
          },
          {
            "codigo": "PEI1104338",
            "nombre": "PERIODISMO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "PIN1204338",
            "nombre": "PERIODISMO INSTITUCIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "172 U.C."
            ]
          },
          {
            "codigo": "SUC1104338",
            "nombre": "SUCESOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "contaduria-12-4",
    "carrera": "Contaduría",
    "mencion": null,
    "version": "12-4",
    "aliasCarrera": [
      "Contaduría",
      "Contaduría Pública"
    ],
    "tituloOriginal": "PENSUM: CONTADURÍA (TRIM) 12-4",
    "totalUc": 180,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102160",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FC0104360",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GL0104360",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IM0104360",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104360",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TE0104360",
            "nombre": "TÉCNICAS DE ESTUDIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AS0204360",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CI0204390",
            "nombre": "CONTABILIDAD I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ICE0204390",
            "nombre": "INTRODUCCIÓN A LAS CIENCIAS ECONÓMICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IR0204360",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MTI0204390",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IM0104360"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "A10303290",
            "nombre": "ADMINISTRACIÓN I",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "C20304390",
            "nombre": "CONTABILIDAD II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CI0204390"
            ]
          },
          {
            "codigo": "M20304390",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTI0204390"
            ]
          },
          {
            "codigo": "MI0304390",
            "nombre": "MICROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ICE0204390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 9,
          "ths": 18,
          "uc": 13
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "ADM0403290",
            "nombre": "ADMINISTRACIÓN II",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "A10303290"
            ]
          },
          {
            "codigo": "CON0404390",
            "nombre": "CONTABILIDAD III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "C20304390"
            ]
          },
          {
            "codigo": "DDD0402260",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "EST0404390",
            "nombre": "ESTADÍSTICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "M20304390"
            ]
          },
          {
            "codigo": "MAC0404390",
            "nombre": "MACROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MI0304390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 9,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "CON0504390",
            "nombre": "CONTABILIDAD IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0404390"
            ]
          },
          {
            "codigo": "COO0504390",
            "nombre": "COMPORTAMIENTO ORGANIZACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADM0403290"
            ]
          },
          {
            "codigo": "EST0504390",
            "nombre": "ESTADÍSTICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0404390"
            ]
          },
          {
            "codigo": "MTF0504390",
            "nombre": "MATEMÁTICA FINANCIERA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "M20304390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 8,
          "ths": 18,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "CDC0604390",
            "nombre": "CONTABILIDAD DE COSTOS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0504390"
            ]
          },
          {
            "codigo": "DME0603290",
            "nombre": "DERECHO MERCANTIL",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "50 U.C."
            ]
          },
          {
            "codigo": "EST0604390",
            "nombre": "ESTADÍSTICA III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0504390"
            ]
          },
          {
            "codigo": "MTF0604390",
            "nombre": "MATEMÁTICA FINANCIERA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTF0504390"
            ]
          },
          {
            "codigo": "SPC0604320",
            "nombre": "SISTEMAS Y PROCEDIMIENTOS CONTABLES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0504390"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 10,
          "ths": 19,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "CDC0704320",
            "nombre": "CONTABILIDAD DE COSTOS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CDC0604390"
            ]
          },
          {
            "codigo": "DLA0704390",
            "nombre": "DERECHO LABORAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "73 U.C.",
              "CON0504390"
            ]
          },
          {
            "codigo": "FIN0704390",
            "nombre": "FINANZAS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTF0604390"
            ]
          },
          {
            "codigo": "ICC0702290",
            "nombre": "INTRODUCCIÓN AL CONOCIMIENTO CIENTÍFICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "TE0104360"
            ]
          },
          {
            "codigo": "IDO0705390",
            "nombre": "INVESTIGACIÓN DE OPERACIONES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "EST0604390"
            ]
          },
          {
            "codigo": "ING0704390",
            "nombre": "INGLÉS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 11,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "API0804390",
            "nombre": "AJUSTE POR INFLACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CDC0704320"
            ]
          },
          {
            "codigo": "AUD0804320",
            "nombre": "AUDITORÍA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "SPC0604320"
            ]
          },
          {
            "codigo": "CDC0804320",
            "nombre": "CONTABILIDAD DE COSTOS III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CDC0704320"
            ]
          },
          {
            "codigo": "FIN0804390",
            "nombre": "FINANZAS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704390"
            ]
          },
          {
            "codigo": "ING0804390",
            "nombre": "INGLÉS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0704390"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "AEF0904390",
            "nombre": "ANÁLISIS DE ESTADOS FINANCIEROS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0804390"
            ]
          },
          {
            "codigo": "AUD0904320",
            "nombre": "AUDITORÍA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AUD0804320"
            ]
          },
          {
            "codigo": "BYS0904390",
            "nombre": "BANCA Y SEGUROS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704390",
              "MTF0604390"
            ]
          },
          {
            "codigo": "LFV0902290",
            "nombre": "LEGISLACIÓN FISCAL VENEZOLANA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "100 U.C."
            ]
          },
          {
            "codigo": "MDI0904390",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0504390",
              "ICC0702290"
            ]
          },
          {
            "codigo": "NIF0904320",
            "nombre": "NORMAS INTERNACIONALES DE INFORMACIÓN FINANCIERA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CDC0804320"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 10,
          "ths": 22,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "AEF1004320",
            "nombre": "ANÁLISIS DE ESTADOS FINANCIEROS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AEF0904390"
            ]
          },
          {
            "codigo": "AUD1004320",
            "nombre": "AUDITORÍA III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AUD0904320"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "ISR1004390",
            "nombre": "IMPUESTO SOBRE LA RENTA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LFV0902290"
            ]
          },
          {
            "codigo": "PRE1004390",
            "nombre": "PRESUPUESTO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SEMINARIO (MODALIDADES DE GRADO)",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 11,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "ISR1104320",
            "nombre": "IMPUESTO SOBRE LA RENTA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ISR1004390"
            ]
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SEMI01"
            ]
          },
          {
            "codigo": "PRE1104390",
            "nombre": "PRESUPUESTO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PRE1004390"
            ]
          },
          {
            "codigo": "TDA1104320",
            "nombre": "TALLER DE AUDITORÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AUD1004320"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 10,
          "ths": 18,
          "uc": 12
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "CGU1204320",
            "nombre": "CONTABILIDAD GUBERNAMENTAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PRE1104390"
            ]
          },
          {
            "codigo": "EDP1203390",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "133 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MODGR01"
            ]
          },
          {
            "codigo": "PLT1204320",
            "nombre": "PLANIFICACIÓN TRIBUTARIA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ISR1104320"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 11,
          "ths": 21,
          "uc": 14
        }
      },
      {
        "titulo": "Otras Unidades Curriculares",
        "trimestre": null,
        "materias": [
          {
            "codigo": "CEL1004300",
            "nombre": "COMERCIO ELECTRÓNICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "133 U.C."
            ]
          },
          {
            "codigo": "MRS1204300",
            "nombre": "MARKETING DE REDES SOCIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "166 U.C."
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Seminario (Modalidades de Grado)",
        "trimestre": null,
        "materias": [
          {
            "codigo": "SMF1003320",
            "nombre": "SEMINARIO METODOLÓGICO DE PROYECTO FACTIBLE (EMPRENDIMIENTO)",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMI1003320",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMP1003320",
            "nombre": "SEMINARIO METODOLÓGICO DE PASANTÍA",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado I",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1106320",
            "nombre": "PROYECTO FACTIBLE I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMF1003320"
            ]
          },
          {
            "codigo": "MGI1106320",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1003320"
            ]
          },
          {
            "codigo": "MGP1106320",
            "nombre": "PASANTÍA I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMP1003320"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado II",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1206320",
            "nombre": "PROYECTO FACTIBLE II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGF1106320"
            ]
          },
          {
            "codigo": "MGI1206320",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGI1106320"
            ]
          },
          {
            "codigo": "MGP1206320",
            "nombre": "PASANTÍA II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGP1106320"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "DPL0302260",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402260",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502260",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTC0302260",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402260",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPC0502260",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AAD1004390",
            "nombre": "AUDITORÍA ADMINISTRATIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "ADV1004320",
            "nombre": "ADMINISTRACIÓN DE VENTAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "AFO1204390",
            "nombre": "AUDITORÍA FORENSE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "CCR1204390",
            "nombre": "CONTABILIZACIÓN DE CRIPTOACTIVOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "COE1004390",
            "nombre": "COACHING EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "FEP1204320",
            "nombre": "FORMULACIÓN Y EVALUACIÓN DE PROYECTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "FPU1004390",
            "nombre": "FINANZAS PÚBLICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "GDS1204390",
            "nombre": "GERENCIA DE SERVICIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "LOR1204390",
            "nombre": "LIDERAZGO ORGANIZACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "PYM1004390",
            "nombre": "PUBLICIDAD Y MERCADEO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "RSE1204390",
            "nombre": "RESPONSABILIDAD SOCIAL EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          },
          {
            "codigo": "TPT1204390",
            "nombre": "TEORÍA Y PRÁCTICA TRIBUTARIA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "119 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "contaduria-12-5",
    "carrera": "Contaduría",
    "mencion": null,
    "version": "12-5",
    "aliasCarrera": [
      "Contaduría",
      "Contaduría Pública"
    ],
    "tituloOriginal": "PENSUM: CONTADURÍA (TRIM) 12-5",
    "totalUc": 197,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ICC0104312",
            "nombre": "INTRODUCCIÓN A LAS CIENCIAS ECONÓMICAS, ADMINISTRATIVAS Y CONTABLES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "ADM0204311",
            "nombre": "ADMINISTRACIÓN I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ICC0104312"
            ]
          },
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CON0205312",
            "nombre": "CONTABILIDAD I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ICC0104312"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INI0204312",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAT0205310",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "ADM0304311",
            "nombre": "ADMINISTRACIÓN II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADM0204311"
            ]
          },
          {
            "codigo": "CON0305312",
            "nombre": "CONTABILIDAD II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CON0205312"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FUD0302210",
            "nombre": "FUNDAMENTOS DEL DERECHO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "INI0304312",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0204312"
            ]
          },
          {
            "codigo": "MAT0305310",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0205310"
            ]
          },
          {
            "codigo": "MIC0304310",
            "nombre": "MICROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ICC0104312"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 12,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "CON0404312",
            "nombre": "CONTABILIDAD III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0305312"
            ]
          },
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DEM0403210",
            "nombre": "DERECHO MERCANTIL",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "FUD0302210"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESP0405310",
            "nombre": "ESTADÍSTICA Y PROBABILIDADES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0305310"
            ]
          },
          {
            "codigo": "MAC0404310",
            "nombre": "MACROECONOMÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MIC0304310"
            ]
          },
          {
            "codigo": "MAF0404310",
            "nombre": "MATEMÁTICA FINANCIERA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0305310"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 11,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "BAS0504310",
            "nombre": "BANCA Y SEGURO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAC0404310"
            ]
          },
          {
            "codigo": "CON0504312",
            "nombre": "CONTABILIDAD IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0404312"
            ]
          },
          {
            "codigo": "COO0504311",
            "nombre": "COMPORTAMIENTO ORGANIZACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADM0304311"
            ]
          },
          {
            "codigo": "DEL0504210",
            "nombre": "DERECHO LABORAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DEM0403210"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESA0505310",
            "nombre": "ESTADÍSTICA APLICADA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ESP0405310"
            ]
          },
          {
            "codigo": "MAF0504310",
            "nombre": "MATEMÁTICA FINANCIERA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAF0404310"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 14,
          "ths": 27,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "ADP0604211",
            "nombre": "ADMINISTRACIÓN PÚBLICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ADM0304311"
            ]
          },
          {
            "codigo": "AUD0605312",
            "nombre": "AUDITORÍA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAF0504310"
            ]
          },
          {
            "codigo": "COC0604212",
            "nombre": "CONTABILIDAD DE CRIPTOACTIVOS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "74 U.C.",
              "CON0404312"
            ]
          },
          {
            "codigo": "COC0605312",
            "nombre": "CONTABILIDAD DE COSTOS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CON0504312"
            ]
          },
          {
            "codigo": "NIA0604312",
            "nombre": "NORMAS INTERNACIONALES DE INFORMACIÓN FINANCIERAS APLICADAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0504312"
            ]
          },
          {
            "codigo": "SPC0604312",
            "nombre": "SISTEMAS Y PROCEDIMIENTOS CONTABLES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CON0404312"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 16,
          "ths": 26,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "AJI0704312",
            "nombre": "AJUSTE POR INFLACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COC0605312"
            ]
          },
          {
            "codigo": "AUD0704312",
            "nombre": "AUDITORÍA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AUD0605312"
            ]
          },
          {
            "codigo": "COA0704312",
            "nombre": "CONTABILIDAD APLICADA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "NIA0604312"
            ]
          },
          {
            "codigo": "COC0704312",
            "nombre": "CONTABILIDAD DE COSTOS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COC0605312"
            ]
          },
          {
            "codigo": "FIN0704310",
            "nombre": "FINANZAS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAF0504310"
            ]
          },
          {
            "codigo": "LEF0704210",
            "nombre": "LEGISLACIÓN FISCAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ADP0604211"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 13,
          "ths": 24,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "AUD0804312",
            "nombre": "AUDITORÍA III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AUD0704312"
            ]
          },
          {
            "codigo": "COA0804312",
            "nombre": "CONTABILIDAD APLICADA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COA0704312"
            ]
          },
          {
            "codigo": "COC0804312",
            "nombre": "CONTABILIDAD DE COSTOS III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COC0704312"
            ]
          },
          {
            "codigo": "FIN0804310",
            "nombre": "FINANZAS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0704310"
            ]
          },
          {
            "codigo": "FIP0804311",
            "nombre": "FINANZAS PÚBLICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADP0604211"
            ]
          },
          {
            "codigo": "ISR0804312",
            "nombre": "IMPUESTO SOBRE LA RENTA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LEF0704210"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 12,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "AEF0904312",
            "nombre": "ANÁLISIS DE ESTADOS FINANCIEROS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIN0804310"
            ]
          },
          {
            "codigo": "ISR0904312",
            "nombre": "IMPUESTO SOBRE LA RENTA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ISR0804312"
            ]
          },
          {
            "codigo": "MEI0904312",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "126 U.C.",
              "ESA0505310"
            ]
          },
          {
            "codigo": "PRC0904311",
            "nombre": "PRESUPUESTO CORPORATIVO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TAA0904212",
            "nombre": "TALLER DE AUDITORÍA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "AUD0804312"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 11,
          "ths": 20,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "AEF1004312",
            "nombre": "ANÁLISIS DE ESTADOS FINANCIEROS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AEF0904312"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "126 U.C."
            ]
          },
          {
            "codigo": "PLT1004212",
            "nombre": "PLANIFICACIÓN TRIBUTARIA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ISR0904312"
            ]
          },
          {
            "codigo": "PRP1007412",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "144 U.C."
            ]
          },
          {
            "codigo": "SMI1004312",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904312"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 15,
          "ths": 23,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "AUA1104312",
            "nombre": "AUDITORÍA APLICADA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TAA0904212"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "144 U.C."
            ]
          },
          {
            "codigo": "PRP1104311",
            "nombre": "PRESUPUESTO PÚBLICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TRI1106312",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004312"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 10,
          "ths": 18,
          "uc": 12
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "COG1204212",
            "nombre": "CONTABILIDAD GUBERNAMENTAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "PRP1104311"
            ]
          },
          {
            "codigo": "EDP1203312",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": "TRI1206412",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106312"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 9,
          "ths": 17,
          "uc": 12
        }
      },
      {
        "titulo": "Electiva Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva Profesional",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AUD1004310",
            "nombre": "AUDITORÍA ADMINISTRATIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "126 U.C."
            ]
          },
          {
            "codigo": "AUF1204310",
            "nombre": "AUDITORÍA FORENSE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": "COE1004310",
            "nombre": "COACHING EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "126 U.C."
            ]
          },
          {
            "codigo": "COE1104310",
            "nombre": "COMERCIO ELECTRÓNICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "144 U.C."
            ]
          },
          {
            "codigo": "COE1204310",
            "nombre": "COMERCIO EXTERIOR",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": "GES1104310",
            "nombre": "GERENCIA DE SERVICIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "144 U.C."
            ]
          },
          {
            "codigo": "TPT1204310",
            "nombre": "TEORÍA Y PRÁCTICA TRIBUTARIA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "derecho-09-6",
    "carrera": "Derecho",
    "mencion": null,
    "version": "09-6",
    "aliasCarrera": [
      "Derecho"
    ],
    "tituloOriginal": "PENSUM: DERECHO (TRIM) 09-6",
    "totalUc": 197,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HID0104321",
            "nombre": "HISTORIA DEL DERECHO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ECP0202221",
            "nombre": "ECONOMÍA POLÍTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FID0202221",
            "nombre": "FILOSOFÍA DEL DERECHO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "HID0104321"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IND0204321",
            "nombre": "INTRODUCCIÓN AL DERECHO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "HID0104321"
            ]
          },
          {
            "codigo": "INI0204321",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SOJ0202221",
            "nombre": "SOCIOLOGÍA JURÍDICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 8,
          "ths": 22,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "DEC0304321",
            "nombre": "DERECHO CONSTITUCIONAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IND0204321"
            ]
          },
          {
            "codigo": "DEH0304221",
            "nombre": "DERECHOS HUMANOS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "FID0202221"
            ]
          },
          {
            "codigo": "DER0304321",
            "nombre": "DERECHO ROMANO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IND0204321"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FUE0304321",
            "nombre": "FUNDAMENTOS DE ESTADÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "ILJ0302221",
            "nombre": "INTRODUCCIÓN A LA LÓGICA JURÍDICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "FID0202221"
            ]
          },
          {
            "codigo": "INI0304321",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0204321"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 11,
          "ths": 24,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DEC0404321",
            "nombre": "DERECHO CONSTITUCIONAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEC0304321"
            ]
          },
          {
            "codigo": "DER0404321",
            "nombre": "DERECHO ROMANO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DER0304321"
            ]
          },
          {
            "codigo": "DIP0404321",
            "nombre": "DERECHO INTERNACIONAL PÚBLICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEC0304321"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "INI0404321",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304321"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 8,
          "ths": 20,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "DEA0504321",
            "nombre": "DERECHO ADMINISTRATIVO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEC0404321"
            ]
          },
          {
            "codigo": "DEC0504321",
            "nombre": "DERECHO CIVIL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DER0404321"
            ]
          },
          {
            "codigo": "DEM0504321",
            "nombre": "DERECHO MERCANTIL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DER0404321"
            ]
          },
          {
            "codigo": "DEP0504321",
            "nombre": "DERECHO PENAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEC0404321"
            ]
          },
          {
            "codigo": "DIP0504321",
            "nombre": "DERECHO INTERNACIONAL PRIVADO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DIP0404321"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 10,
          "ths": 22,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "DEA0604321",
            "nombre": "DERECHO ADMINISTRATIVO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEA0504321"
            ]
          },
          {
            "codigo": "DEC0604321",
            "nombre": "DERECHO CIVIL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEC0504321"
            ]
          },
          {
            "codigo": "DEF0603221",
            "nombre": "DERECHO DE FAMILIA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "DEC0504321"
            ]
          },
          {
            "codigo": "DEP0604321",
            "nombre": "DERECHO PENAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEP0504321"
            ]
          },
          {
            "codigo": "DET0604321",
            "nombre": "DERECHO DEL TRABAJO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEC0504321"
            ]
          },
          {
            "codigo": "TGP0604321",
            "nombre": "TEORÍA GENERAL DE LA PRUEBA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEP0504321"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 12,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "DEP0704321",
            "nombre": "DERECHO PENAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEP0604321"
            ]
          },
          {
            "codigo": "DET0703321",
            "nombre": "DERECHO TRIBUTARIO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "DEA0604321"
            ]
          },
          {
            "codigo": "OBL0704321",
            "nombre": "OBLIGACIONES I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEC0604321"
            ]
          },
          {
            "codigo": "TEG0704321",
            "nombre": "TEORÍA GENERAL DE LA PRUEBA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TGP0604321"
            ]
          },
          {
            "codigo": "TEP0704321",
            "nombre": "TEORÍA DEL PROCESO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TGP0604321"
            ]
          },
          {
            "codigo": "VIG0704221",
            "nombre": "VIOLENCIA DE GÉNERO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DEP0604321"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 11,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "DCA0804321",
            "nombre": "DERECHO CONTENCIOSO ADMINISTRATIVO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DET0703321"
            ]
          },
          {
            "codigo": "DPP0804321",
            "nombre": "DERECHO PROCESAL PENAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEP0704321",
              "TEP0704321"
            ]
          },
          {
            "codigo": "DPT0804321",
            "nombre": "DERECHO PROCESAL DEL TRABAJO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DET0604321"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "MEL0804221",
            "nombre": "MEDICINA LEGAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DEP0704321"
            ]
          },
          {
            "codigo": "OBL0804321",
            "nombre": "OBLIGACIONES II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "OBL0704321"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 14,
          "ths": 24,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "COG0904221",
            "nombre": "CONTRATOS Y GARANTÍAS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "OBL0804321"
            ]
          },
          {
            "codigo": "DCA0904321",
            "nombre": "DERECHO CONTENCIOSO ADMINISTRATIVO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DCA0804321"
            ]
          },
          {
            "codigo": "DES0904321",
            "nombre": "DERECHO DE SUCESIONES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DEF0603221"
            ]
          },
          {
            "codigo": "DPP0904321",
            "nombre": "DERECHO PROCESAL PENAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DPP0804321"
            ]
          },
          {
            "codigo": "MEI0904321",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "122 U.C.",
              "FUE0304321"
            ]
          },
          {
            "codigo": "REJ0904321",
            "nombre": "REDACCIÓN JURÍDICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "122 U.C."
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 13,
          "ths": 24,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "DPC1004321",
            "nombre": "DERECHO PROCESAL CIVIL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TEP0704321"
            ]
          },
          {
            "codigo": "DPT1004321",
            "nombre": "DERECHO PROCESAL TRIBUTARIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DCA0904321"
            ]
          },
          {
            "codigo": "ETP1004221",
            "nombre": "ÉTICA PÚBLICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "122 U.C."
            ]
          },
          {
            "codigo": "PRP1007421",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "SMI1004321",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904321"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 15,
          "ths": 23,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "DPC1104321",
            "nombre": "DERECHO PROCESAL CIVIL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DPC1004321"
            ]
          },
          {
            "codigo": "EDP1104221",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ETP1004221"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ORJ1104221",
            "nombre": "ORATORIA JURÍDICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "TRI1106321",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004321"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 15,
          "ths": 22,
          "uc": 12
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "MRC1204321",
            "nombre": "MEDIOS ALTERNOS DE RESOLUCIÓN DE CONFLICTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ORJ1104221"
            ]
          },
          {
            "codigo": "PRC1204321",
            "nombre": "PROCEDIMIENTOS CONSTITUCIONALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DPC1104321",
              "DPP0904321"
            ]
          },
          {
            "codigo": "PRE1204321",
            "nombre": "PROCESOS ESPECIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DPC1104321"
            ]
          },
          {
            "codigo": "TRI1206421",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106321"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 13,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Electiva Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva Profesional",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AJU1204221",
            "nombre": "ARGUMENTACIÓN JURÍDICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "155 U.C."
            ]
          },
          {
            "codigo": "CAF1204221",
            "nombre": "CORRUPCIÓN EN EL ÁMBITO DE LA FUNCIÓN PÚBLICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "155 U.C."
            ]
          },
          {
            "codigo": "CPC0804221",
            "nombre": "CRIMINOLOGÍA Y POLÍTICA CRIMINAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "105 U.C."
            ]
          },
          {
            "codigo": "DCE0804221",
            "nombre": "DERECHO CORPORATIVO, EMPRESA Y GOBIERNO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "105 U.C."
            ]
          },
          {
            "codigo": "DDI1104221",
            "nombre": "DERECHO DIGITAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "DHA1204221",
            "nombre": "DERECHOS HUMANOS Y ACCIÓN HUMANITARIA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "155 U.C."
            ]
          },
          {
            "codigo": "DMN0804221",
            "nombre": "DERECHO MIGRATORIO Y NUEVOS TIEMPOS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "105 U.C."
            ]
          },
          {
            "codigo": "EFC1104221",
            "nombre": "EXPERTICIA FORENSE Y CRIMINALÍSTICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "FDN1104221",
            "nombre": "FUNDAMENTOS DE DERECHO NOTARIAL Y REGISTRAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "INF1204221",
            "nombre": "INFOGOBIERNO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "155 U.C."
            ]
          },
          {
            "codigo": "LAT0804221",
            "nombre": "LEGISLACIÓN APLICABLE AL TURISMO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "105 U.C."
            ]
          },
          {
            "codigo": "PDI0804221",
            "nombre": "PERSPECTIVAS DEL DERECHO INQUILINARIO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "105 U.C."
            ]
          },
          {
            "codigo": "RJG1104221",
            "nombre": "RÉGIMEN JURÍDICO DEL GOBIERNO MUNICIPAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "RPL1204221",
            "nombre": "RÉGIMEN DE PUERTO LIBRE, PESCA Y ZONAS ECONÓMICAS ESPECIALES",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "155 U.C."
            ]
          },
          {
            "codigo": "SLR1104221",
            "nombre": "SALUD LABORAL Y RESPONSABILIDAD EMPRESARIAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "138 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "idiomas-modernos-07-a",
    "carrera": "Idiomas Modernos",
    "mencion": null,
    "version": "07-A",
    "aliasCarrera": [
      "Idiomas Modernos"
    ],
    "tituloOriginal": "PENSUM: IDIOMAS MODERNOS (TRIM) 07-A",
    "totalUc": 170,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102160",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FC0104360",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GL0104360",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IM0104360",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104360",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TE0104360",
            "nombre": "TÉCNICAS DE ESTUDIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AS0204360",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CEE0204370",
            "nombre": "COMPOSICIÓN Y ESTILO DEL ESPAÑOL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "GL0104360"
            ]
          },
          {
            "codigo": "IIM0204370",
            "nombre": "INTRODUCCIÓN A LOS IDIOMAS MODERNOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IR0204360",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SME0204370",
            "nombre": "SINTAXIS Y MORFOLOGÍA DEL ESPAÑOL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "GL0104360"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "F10304370",
            "nombre": "FRANCÉS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FFF0304370",
            "nombre": "FONÉTICA Y FONOLOGÍA DEL FRANCÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IIM0204370"
            ]
          },
          {
            "codigo": "FFI0304370",
            "nombre": "FONÉTICA Y FONOLOGÍA DEL INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IIM0204370"
            ]
          },
          {
            "codigo": "HLH0305370",
            "nombre": "HISTORIA Y LITERATURA HISPANOAMERICANA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CEE0204370",
              "SME0204370"
            ]
          },
          {
            "codigo": "110304370",
            "nombre": "INGLÉS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 11,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402260",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FRA0404370",
            "nombre": "FRANCÉS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "F10304370",
              "FFF0304370"
            ]
          },
          {
            "codigo": "ING0404370",
            "nombre": "INGLÉS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FFI0304370",
              "110304370"
            ]
          },
          {
            "codigo": "SIN0404370",
            "nombre": "SINTAXIS Y MORFOLOGÍA DEL INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FFI0304370"
            ]
          },
          {
            "codigo": "SMF0404370",
            "nombre": "SINTAXIS Y MORFOLOGÍA DEL FRANCÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FFF0304370"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 8,
          "ths": 20,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "FRA0504370",
            "nombre": "FRANCÉS III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0404370",
              "SMF0404370"
            ]
          },
          {
            "codigo": "ING0504370",
            "nombre": "INGLÉS III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0404370",
              "SIN0404370"
            ]
          },
          {
            "codigo": "LEF0505370",
            "nombre": "LECTURA Y ESCRITURA EN FRANCÉS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SMF0404370"
            ]
          },
          {
            "codigo": "LIN0505370",
            "nombre": "LECTURA Y ESCRITURA EN INGLÉS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SIN0404370"
            ]
          },
          {
            "codigo": "PNL0503370",
            "nombre": "PSICONEUROLINGÜÍSTICA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "TE0104360"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 10,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "FIT0604370",
            "nombre": "FONÉTICA Y FONOLOGÍA DEL ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0504370",
              "ING0504370",
              "LEF0505370",
              "LIN0505370"
            ]
          },
          {
            "codigo": "FRA0604370",
            "nombre": "FRANCÉS IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0504370",
              "LEF0505370"
            ]
          },
          {
            "codigo": "ING0604370",
            "nombre": "INGLÉS IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0504370",
              "LIN0505370"
            ]
          },
          {
            "codigo": "ITA0604370",
            "nombre": "ITALIANO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0504370",
              "ING0504370",
              "LEF0505370",
              "LIN0505370"
            ]
          },
          {
            "codigo": "ITI0604370",
            "nombre": "INTRO. A LA TRADUCCIÓN E INTERPRETACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0504370",
              "LIN0505370"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "FRA0703270",
            "nombre": "FRANCÉS V",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "FRA0604370"
            ]
          },
          {
            "codigo": "HIN0705370",
            "nombre": "HISTORIA Y LITERATURA INGLESAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "LIN0505370"
            ]
          },
          {
            "codigo": "ICC0702290",
            "nombre": "INTRODUCCIÓN AL CONOCIMIENTO CIENTÍFICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "TE0104360"
            ]
          },
          {
            "codigo": "ING0703270",
            "nombre": "INGLÉS V",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "ING0604370"
            ]
          },
          {
            "codigo": "ITA0704370",
            "nombre": "ITALIANO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIT0604370",
              "ITA0604370"
            ]
          },
          {
            "codigo": "SIT0704370",
            "nombre": "SINTAXIS Y MORFOLOGÍA DEL ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FIT0604370"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 13,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "FDE0804390",
            "nombre": "FUNDAMENTOS DE ESTADÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ICC0702290",
              "IM0104360"
            ]
          },
          {
            "codigo": "FRA0803270",
            "nombre": "FRANCÉS VI",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "FRA0703270"
            ]
          },
          {
            "codigo": "HLF0805370",
            "nombre": "HISTORIA Y LITERATURA FRANCESAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "LEF0505370"
            ]
          },
          {
            "codigo": "ING0803270",
            "nombre": "INGLÉS VI",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "ING0703270"
            ]
          },
          {
            "codigo": "ITA0804370",
            "nombre": "ITALIANO III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITA0704370",
              "SIT0704370"
            ]
          },
          {
            "codigo": "LIT0805370",
            "nombre": "LECTURA Y ESCRITURA EN ITALIANO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SIT0704370"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 16,
          "ths": 24,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "127 U.C."
            ]
          },
          {
            "codigo": "HLE0905370",
            "nombre": "HISTORIA Y LITERATURA ESTADOUNIDENSES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "HIN0705370"
            ]
          },
          {
            "codigo": "HLI0905370",
            "nombre": "HISTORIA Y LITERATURA ITALIANAS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "LIT0805370"
            ]
          },
          {
            "codigo": "ITA0904370",
            "nombre": "ITALIANO IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITA0804370",
              "LIT0805370"
            ]
          },
          {
            "codigo": "MDI0904390",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FDE0804390"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HLF1005370",
            "nombre": "HISTORIA Y LITERATURA FRANCÓFONAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "HLF0805370"
            ]
          },
          {
            "codigo": "HLI1005370",
            "nombre": "HISTORIA Y LITERATURA ITALIANAS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "HLI0905370"
            ]
          },
          {
            "codigo": "ITA1003270",
            "nombre": "ITALIANO V",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "ITA0904370"
            ]
          },
          {
            "codigo": null,
            "nombre": "SEMINARIO (MODALIDADES DE GRADO)",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 12,
          "ths": 21,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITA1103270",
            "nombre": "ITALIANO VI",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "ITA1003270"
            ]
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 4,
          "hp": 9,
          "ths": 13,
          "uc": 8
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EYD1203370",
            "nombre": "ÉTICA Y DEONTOLOGÍA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MODGR01"
            ]
          }
        ],
        "totales": {
          "ht": 5,
          "hp": 4,
          "ths": 9,
          "uc": 6
        }
      },
      {
        "titulo": "Seminario (Modalidades de Grado)",
        "trimestre": null,
        "materias": [
          {
            "codigo": "SMF1003370",
            "nombre": "SEMINARIO METODOLÓGICO DE PROYECTO FACTIBLE (EMPRENDIMIENTO)",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMI1003370",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMP1003370",
            "nombre": "SEMINARIO METODOLÓGICO DE PASANTÍA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado I",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1106370",
            "nombre": "PROYECTO FACTIBLE I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMF1003370"
            ]
          },
          {
            "codigo": "MGI1106370",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1003370"
            ]
          },
          {
            "codigo": "MGP1106370",
            "nombre": "PASANTÍA I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMP1003370"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado II",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1206370",
            "nombre": "PROYECTO FACTIBLE II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGF1106370"
            ]
          },
          {
            "codigo": "MGI1206370",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGI1106370"
            ]
          },
          {
            "codigo": "MGP1206370",
            "nombre": "PASANTÍA II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGP1106370"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Sociohumanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "DPL0302260",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402260",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502260",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTC0302260",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402260",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPC0502260",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AFR1004370",
            "nombre": "ANÁLISIS Y CREACIÓN DE TEXTOS LITERARIOS EN FRANCÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "131 U.C."
            ]
          },
          {
            "codigo": "AIN0904370",
            "nombre": "ANÁLISIS Y CREACIÓN DE TEXTOS LITERARIOS EN INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          },
          {
            "codigo": "AIT1104370",
            "nombre": "ANÁLISIS Y CREACIÓN DE TEXTOS LITERARIOS EN ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "147 U.C."
            ]
          },
          {
            "codigo": "ALE0904390",
            "nombre": "ALEMÁN I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          },
          {
            "codigo": "ALE1004390",
            "nombre": "ALEMÁN II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ALE0904390"
            ]
          },
          {
            "codigo": "LAR1004390",
            "nombre": "LITERATURA Y ARTE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          },
          {
            "codigo": "OPP0904390",
            "nombre": "ORATORIA Y PROYECCIÓN PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          },
          {
            "codigo": "POR0904390",
            "nombre": "PORTUGUÉS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          },
          {
            "codigo": "POR1004390",
            "nombre": "PORTUGUÉS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "POR0904390"
            ]
          },
          {
            "codigo": "TEI1104390",
            "nombre": "TRADUCCIÓN TÉCNICA ESPAÑOL - INGLÉS - ESPAÑOL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TLI1004390"
            ]
          },
          {
            "codigo": "TLI1004390",
            "nombre": "TRADUCCIÓN E INTERPRETACIÓN DE TEXTOS LEGALES INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TRI0904390"
            ]
          },
          {
            "codigo": "TRI0904390",
            "nombre": "TÉCNICAS DE TRADUCCIÓN ESPAÑOL-INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "idiomas-modernos-07-b",
    "carrera": "Idiomas Modernos",
    "mencion": null,
    "version": "07-B",
    "aliasCarrera": [
      "Idiomas Modernos"
    ],
    "tituloOriginal": "PENSUM: IDIOMAS MODERNOS (TRIM) 07-B",
    "totalUc": 193,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IIM0103333",
            "nombre": "INTRODUCCIÓN A LOS IDIOMAS MODERNOS",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FFE0204233",
            "nombre": "FONÉTICA Y FONOLOGÍA DEL ESPAÑOL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "GRL0104300"
            ]
          },
          {
            "codigo": "FRA0205333",
            "nombre": "FRANCÉS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "IIM0103333"
            ]
          },
          {
            "codigo": "GRG0205333",
            "nombre": "GRAMÁTICA ESPAÑOLA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "GRL0104300"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ING0205333",
            "nombre": "INGLÉS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "IIM0103333"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 16,
          "ths": 27,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FFF0304233",
            "nombre": "FONÉTICA Y FONOLOGÍA DEL FRANCÉS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "FRA0205333"
            ]
          },
          {
            "codigo": "FFI0304233",
            "nombre": "FONÉTICA Y FONOLOGÍA DEL INGLÉS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ING0205333"
            ]
          },
          {
            "codigo": "FRA0305333",
            "nombre": "FRANCÉS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRA0205333"
            ]
          },
          {
            "codigo": "ING0305333",
            "nombre": "INGLÉS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ING0205333"
            ]
          },
          {
            "codigo": "LEE0305333",
            "nombre": "LECTURA Y ESCRITURA DEL ESPAÑOL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "GRG0205333"
            ]
          },
          {
            "codigo": "PSL0303333",
            "nombre": "PSICOLINGÜÍSTICA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 15,
          "ths": 28,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "CEE0405333",
            "nombre": "COMPOSICIÓN Y ESTILO DEL ESPAÑOL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "LEE0305333"
            ]
          },
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FRA0405333",
            "nombre": "FRANCÉS III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRA0305333"
            ]
          },
          {
            "codigo": "ING0405333",
            "nombre": "INGLÉS III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ING0305333"
            ]
          },
          {
            "codigo": "SMF0404333",
            "nombre": "SINTAXIS Y MORFOLOGÍA DEL FRANCÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FFF0304233",
              "FRA0305333"
            ]
          },
          {
            "codigo": "SMI0404333",
            "nombre": "SINTAXIS Y MORFOLOGÍA DEL INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FFI0304233",
              "ING0305333"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 13,
          "ths": 27,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FRA0504333",
            "nombre": "FRANCÉS IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0405333"
            ]
          },
          {
            "codigo": "HLH0504333",
            "nombre": "HISTORIA Y LITERATURA HISPANOAMERICANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CEE0405333"
            ]
          },
          {
            "codigo": "ING0504333",
            "nombre": "INGLÉS IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0405333"
            ]
          },
          {
            "codigo": "LEF0504333",
            "nombre": "LECTURA Y ESCRITURA EN FRANCÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0405333",
              "SMF0404333"
            ]
          },
          {
            "codigo": "LEI0504333",
            "nombre": "LECTURA Y ESCRITURA EN INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "SMI0404333"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 10,
          "ths": 22,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "FRA0604333",
            "nombre": "FRANCÉS V",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0504333"
            ]
          },
          {
            "codigo": "HLF0605333",
            "nombre": "HISTORIA Y LITERATURA FRANCESA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRA0504333",
              "LEF0504333"
            ]
          },
          {
            "codigo": "HLI0605333",
            "nombre": "HISTORIA Y LITERATURA INGLESA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ING0504333",
              "LEI0504333"
            ]
          },
          {
            "codigo": "ING0604333",
            "nombre": "INGLÉS V",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0504333"
            ]
          },
          {
            "codigo": "ITA0605333",
            "nombre": "ITALIANO I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "IIM0103333"
            ]
          },
          {
            "codigo": "LIG0604333",
            "nombre": "LINGÜÍSTICA GENERAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CEE0405333"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 15,
          "ths": 27,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "FFI0704333",
            "nombre": "FONÉTICA Y FONOLOGÍA DEL ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITA0605333"
            ]
          },
          {
            "codigo": "FRA0704333",
            "nombre": "FRANCÉS VI",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FRA0604333"
            ]
          },
          {
            "codigo": "HLE0705333",
            "nombre": "HISTORIA Y LITERATURA ESTADOUNIDENSE",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ING0604333",
              "LEI0504333"
            ]
          },
          {
            "codigo": "ING0704333",
            "nombre": "INGLÉS VI",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0604333"
            ]
          },
          {
            "codigo": "ITA0705333",
            "nombre": "ITALIANO II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ITA0605333"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "AT10804333",
            "nombre": "ANÁLISIS DE TEXTOS LITERARIOS EN INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "108 U.C."
            ]
          },
          {
            "codigo": "FUE0804333",
            "nombre": "FUNDAMENTOS DE ESTADÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "HLF0805333",
            "nombre": "HISTORIA Y LITERATURA FRANCÓFONAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRA0604333"
            ]
          },
          {
            "codigo": "ITA0805333",
            "nombre": "ITALIANO III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ITA0705333"
            ]
          },
          {
            "codigo": "SMI0804333",
            "nombre": "SINTAXIS Y MORFOLOGÍA DEL ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FFI0704333",
              "ITA0705333"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "ATF0904333",
            "nombre": "ANÁLISIS DE TEXTOS LITERARIOS EN FRANCÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "123 U.C."
            ]
          },
          {
            "codigo": "ITA0904333",
            "nombre": "ITALIANO IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITA0805333"
            ]
          },
          {
            "codigo": "ITI0905333",
            "nombre": "INTRODUCCIÓN A LA TRADUCCIÓN E INTERPRETACIÓN",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRA0704333",
              "ING0704333"
            ]
          },
          {
            "codigo": "LEI0904333",
            "nombre": "LECTURA Y ESCRITURA DEL ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITA0805333",
              "SMI0804333"
            ]
          },
          {
            "codigo": "MEI0904333",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FUE0804333"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 11,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "HLI1005333",
            "nombre": "HISTORIA Y LITERATURA ITALIANA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ITA0904333",
              "LEI0904333"
            ]
          },
          {
            "codigo": "ITA1004333",
            "nombre": "ITALIANO V",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITA0904333"
            ]
          },
          {
            "codigo": "PRP1007433",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 0,
            "hp": 7,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "SMI1004333",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904333"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 16,
          "ths": 24,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "EDP1104333",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "169 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "153 U.C."
            ]
          },
          {
            "codigo": "ITA1104333",
            "nombre": "ITALIANO VI",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITA1004333"
            ]
          },
          {
            "codigo": "TET1104233",
            "nombre": "TÉCNICA DE TRADUCCIÓN",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ITI0905333"
            ]
          },
          {
            "codigo": "TRI1106333",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004333"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 13,
          "ths": 22,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "ATI1204333",
            "nombre": "ANÁLISIS DE TEXTOS LITERARIOS EN ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "169 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "169 U.C."
            ]
          },
          {
            "codigo": "TRI1206433",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106333"
            ]
          }
        ],
        "totales": {
          "ht": 6,
          "hp": 8,
          "ths": 14,
          "uc": 10
        }
      },
      {
        "titulo": "Electiva Socio Humanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva Profesional",
        "trimestre": null,
        "materias": [
          {
            "codigo": "AFR1004370",
            "nombre": "ANÁLISIS Y CREACIÓN DE TEXTOS LITERARIOS EN FRANCÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "142 U.C."
            ]
          },
          {
            "codigo": "AIN0904370",
            "nombre": "ANÁLISIS Y CREACIÓN DE TEXTOS LITERARIOS EN INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "127 U.C."
            ]
          },
          {
            "codigo": "AIT1104370",
            "nombre": "ANÁLISIS Y CREACIÓN DE TEXTOS LITERARIOS EN ITALIANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "ALE1004333",
            "nombre": "ALEMÁN I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "ALE1004390",
            "nombre": "ALEMÁN II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ALE1004333"
            ]
          },
          {
            "codigo": "POR1004333",
            "nombre": "PORTUGUÉS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "POR1004390",
            "nombre": "PORTUGUÉS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "POR1004333"
            ]
          },
          {
            "codigo": "TEI1104390",
            "nombre": "TRADUCCIÓN TÉCNICA ESPAÑOL - INGLÉS - ESPAÑOL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "TLI1004390",
            "nombre": "TRADUCCIÓN E INTERPRETACIÓN DE TEXTOS LEGALES INGLÉS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "ingenieria-de-sistemas-17-5",
    "carrera": "Ingeniería de Sistemas",
    "mencion": null,
    "version": "17-5",
    "aliasCarrera": [
      "Ingeniería de Sistemas"
    ],
    "tituloOriginal": "PENSUM: INGENIERÍA DE SISTEMAS (TRIM) 17-5",
    "totalUc": 168,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102160",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FC0104360",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GL0104360",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IM0104360",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104360",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TE0104360",
            "nombre": "TÉCNICAS DE ESTUDIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AD0204380",
            "nombre": "ÁLGEBRA DISCRETA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "AS0204360",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IIS0204380",
            "nombre": "INTRODUCCIÓN A LA INGENIERÍA DE SISTEMAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITI0104360"
            ]
          },
          {
            "codigo": "IR0204360",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MTI0204390",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IM0104360"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "AL0304380",
            "nombre": "ÁLGEBRA LINEAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FI0304380",
            "nombre": "FÍSICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTI0204390"
            ]
          },
          {
            "codigo": "M20304390",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTI0204390"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "TP0304380",
            "nombre": "TÉCNICAS DE PROGRAMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AD0204380"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 8,
          "ths": 18,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402260",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FID0404380",
            "nombre": "FÍSICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FI0304380"
            ]
          },
          {
            "codigo": "LFU0403180",
            "nombre": "LABORATORIO DE FÍSICA I",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 1,
            "prelaciones": [
              "FI0304380"
            ]
          },
          {
            "codigo": "MAT0404380",
            "nombre": "MATEMÁTICA III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "M20304390"
            ]
          },
          {
            "codigo": "PRU0405380",
            "nombre": "PROGRAMACIÓN I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TP0304380"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "EDD0504380",
            "nombre": "ESTRUCTURA DE DATOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AL0304380",
              "TP0304380"
            ]
          },
          {
            "codigo": "LFD0503180",
            "nombre": "LABORATORIO DE FÍSICA II",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 1,
            "prelaciones": [
              "FID0404380",
              "LFU0403180"
            ]
          },
          {
            "codigo": "MAC0504380",
            "nombre": "MATEMÁTICA IV",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0404380"
            ]
          },
          {
            "codigo": "PRD0505380",
            "nombre": "PROGRAMACIÓN II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PRU0405380"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 10,
          "ths": 18,
          "uc": 12
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "BDU0604380",
            "nombre": "BASE DE DATOS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EDD0504380"
            ]
          },
          {
            "codigo": "INT0604380",
            "nombre": "INGLÉS TÉCNICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAV0604380",
            "nombre": "MATEMÁTICA V",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAC0504380"
            ]
          },
          {
            "codigo": "PRT0605380",
            "nombre": "PROGRAMACIÓN III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PRD0505380"
            ]
          },
          {
            "codigo": "SIU0605380",
            "nombre": "SISTEMAS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "IIS0204380"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "BDD0705380",
            "nombre": "BASE DE DATOS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "BDU0604380"
            ]
          },
          {
            "codigo": "ICC0702290",
            "nombre": "INTRODUCCIÓN AL CONOCIMIENTO CIENTÍFICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "TE0104360"
            ]
          },
          {
            "codigo": "MOP0704380",
            "nombre": "MODELOS PROBABILÍSTICOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0404380"
            ]
          },
          {
            "codigo": "PRC0705380",
            "nombre": "PROGRAMACIÓN IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PRT0605380"
            ]
          },
          {
            "codigo": "SID0705380",
            "nombre": "SISTEMAS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "BDU0604380",
              "PRD0505380",
              "SIU0605380"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 11,
          "ths": 21,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "ADC0804380",
            "nombre": "ARQUITECTURA DEL COMPUTADOR",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LFD0503180"
            ]
          },
          {
            "codigo": "CAN0804380",
            "nombre": "CÁLCULO NUMÉRICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAV0604380",
              "PRD0505380"
            ]
          },
          {
            "codigo": "ESA0804380",
            "nombre": "ESTADÍSTICA APLICADA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MOP0704380"
            ]
          },
          {
            "codigo": "IOI0804380",
            "nombre": "INVESTIGACIÓN DE OPERACIONES PARA INGENIEROS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AL0304380"
            ]
          },
          {
            "codigo": "SIT0805380",
            "nombre": "SISTEMAS III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "BDD0705380",
              "SID0705380"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 11,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "100 U.C."
            ]
          },
          {
            "codigo": "INE0904380",
            "nombre": "INGENIERÍA ECONÓMICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "110 U.C.",
              "IOI0804380"
            ]
          },
          {
            "codigo": "MDI0904390",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESA0804380",
              "ICC0702290"
            ]
          },
          {
            "codigo": "SIG0905380",
            "nombre": "SISTEMAS DE INFORMACIÓN GERENCIAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SIT0805380"
            ]
          },
          {
            "codigo": "SIO0904380",
            "nombre": "SISTEMAS OPERATIVOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADC0804380"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 11,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "120 U.C."
            ]
          },
          {
            "codigo": "HGU1004380",
            "nombre": "HERRAMIENTAS GERENCIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "SIG0905380"
            ]
          },
          {
            "codigo": "MDS1004280",
            "nombre": "METODOLOGÍA DE DESARROLLO DE SOFTWARE",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "120 U.C."
            ]
          },
          {
            "codigo": "RDD1005380",
            "nombre": "REDES DE DATOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "120 U.C.",
              "SIO0904380"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 10,
          "ths": 17,
          "uc": 11
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "ECP1104380",
            "nombre": "EVALUACIÓN Y CONTROL DE PROYECTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "HGU1004380",
              "INE0904380",
              "MDI0904390"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "130 U.C."
            ]
          },
          {
            "codigo": "INT1105380",
            "nombre": "INTRODUCCIÓN A LAS TELECOMUNICACIONES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "RDD1005380"
            ]
          },
          {
            "codigo": null,
            "nombre": "SEMINARIO (MODALIDADES DE GRADO)",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 8,
          "ths": 17,
          "uc": 12
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "ADS1205380",
            "nombre": "AUDITORÍA DE SISTEMAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INT1105380",
              "PRC0705380"
            ]
          },
          {
            "codigo": "EDP1203380",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "140 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "150 U.C."
            ]
          },
          {
            "codigo": "SIO1204380",
            "nombre": "SIMULACIÓN Y OPTIMIZACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CAN0804380",
              "ECP1104380",
              "MOP0704380"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 9,
          "ths": 18,
          "uc": 12
        }
      },
      {
        "titulo": "Periodo 13",
        "trimestre": 13,
        "materias": [
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MODGR01"
            ]
          }
        ],
        "totales": {
          "ht": 2,
          "hp": 4,
          "ths": 6,
          "uc": 3
        }
      },
      {
        "titulo": "Seminario (Modalidades de Grado)",
        "trimestre": null,
        "materias": [
          {
            "codigo": "SMF1003380",
            "nombre": "SEMINARIO METODOLÓGICO DE PROYECTO FACTIBLE (EMPRENDIMIENTO)",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMI1003380",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMP1003380",
            "nombre": "SEMINARIO METODOLÓGICO DE PASANTÍA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado I",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1106380",
            "nombre": "PROYECTO FACTIBLE I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "141 U.C.",
              "SMF1003380"
            ]
          },
          {
            "codigo": "MGI1106380",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "141 U.C.",
              "SMI1003380"
            ]
          },
          {
            "codigo": "MGP1106380",
            "nombre": "PASANTÍA I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "141 U.C.",
              "SMP1003380"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado II",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1206380",
            "nombre": "PROYECTO FACTIBLE II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGF1106380"
            ]
          },
          {
            "codigo": "MGI1206380",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGI1106380"
            ]
          },
          {
            "codigo": "MGP1206380",
            "nombre": "PASANTÍA II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGP1106380"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Sociohumanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "DPL0302260",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402260",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502260",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTC0302260",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402260",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPC0502260",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "ADR0904380",
            "nombre": "ADMINISTRACIÓN DE REDES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "100 U.C."
            ]
          },
          {
            "codigo": "DAM1104380",
            "nombre": "DESARROLLO DE APLICACIONES MÓVILES CON ANDROID",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "130 U.C.",
              "RDD1005380"
            ]
          },
          {
            "codigo": "RFI0904380",
            "nombre": "SISTEMAS DE IDENTIFICACIÓN POR RADIO FRECUENCIA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "100 U.C.",
              "ADC0804380",
              "LFD0503180"
            ]
          },
          {
            "codigo": "ROB0904380",
            "nombre": "ROBÓTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "100 U.C.",
              "ADC0804380",
              "LFD0503180"
            ]
          },
          {
            "codigo": "SEI1004380",
            "nombre": "SEGURIDAD INFORMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "120 U.C."
            ]
          },
          {
            "codigo": "SFL1004380",
            "nombre": "SOFTWARE LIBRE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "120 U.C.",
              "SIO0904380"
            ]
          },
          {
            "codigo": "TEL1104380",
            "nombre": "TELEINFORMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "130 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "ingenieria-de-sistemas-17-6",
    "carrera": "Ingeniería de Sistemas",
    "mencion": null,
    "version": "17-6",
    "aliasCarrera": [
      "Ingeniería de Sistemas"
    ],
    "tituloOriginal": "PENSUM: INGENIERÍA DE SISTEMAS (TRIM) 17-6",
    "totalUc": 202,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IIG0104341",
            "nombre": "INTRODUCCIÓN A LA INGENIERÍA DE SISTEMAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "ALD0204341",
            "nombre": "ÁLGEBRA DISCRETA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "DIB0203141",
            "nombre": "DIBUJO I",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "GEA0205341",
            "nombre": "GEOMETRÍA ANALÍTICA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAT0205341",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "QUG0205341",
            "nombre": "QUÍMICA GENERAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 18,
          "ths": 30,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "ALL0304341",
            "nombre": "ÁLGEBRA LINEAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "GEA0205341",
              "MAT0205341"
            ]
          },
          {
            "codigo": "DIB0303141",
            "nombre": "DIBUJO II",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 1,
            "prelaciones": [
              "DIB0203141"
            ]
          },
          {
            "codigo": "FIS0304341",
            "nombre": "FÍSICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0205341"
            ]
          },
          {
            "codigo": "INI0304341",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAT0305341",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "GEA0205341",
              "MAT0205341"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "TEP0304341",
            "nombre": "TÉCNICAS DE PROGRAMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ALD0204341"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FIS0405341",
            "nombre": "FÍSICA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FIS0304341"
            ]
          },
          {
            "codigo": "INI0404341",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304341"
            ]
          },
          {
            "codigo": "LAF0403141",
            "nombre": "LABORATORIO DE FÍSICA I",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 1,
            "prelaciones": [
              "FIS0304341"
            ]
          },
          {
            "codigo": "MAT0405341",
            "nombre": "MATEMÁTICA III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0305341"
            ]
          },
          {
            "codigo": "PRO0405341",
            "nombre": "PROGRAMACIÓN I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "TEP0304341"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "CIE0505341",
            "nombre": "CIRCUITOS ELÉCTRICOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FIS0405341"
            ]
          },
          {
            "codigo": "ESD0504341",
            "nombre": "ESTRUCTURA DE DATOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PRO0405341"
            ]
          },
          {
            "codigo": "INI0504341",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0404341"
            ]
          },
          {
            "codigo": "MAT0505341",
            "nombre": "MATEMÁTICA IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0405341"
            ]
          },
          {
            "codigo": "MER0505341",
            "nombre": "MECÁNICA RACIONAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FIS0304341"
            ]
          },
          {
            "codigo": "PRO0505341",
            "nombre": "PROGRAMACIÓN II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PRO0405341"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 16,
          "ths": 28,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "BAD0604341",
            "nombre": "BASE DE DATOS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESD0504341"
            ]
          },
          {
            "codigo": "ELE0606341",
            "nombre": "ELECTRÓNICA",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "CIE0505341"
            ]
          },
          {
            "codigo": "ESP0605341",
            "nombre": "ESTADÍSTICA Y PROBABILIDADES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0505341"
            ]
          },
          {
            "codigo": "PRO0605341",
            "nombre": "PROGRAMACIÓN III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PRO0505341"
            ]
          },
          {
            "codigo": "SIS0605341",
            "nombre": "SISTEMAS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PRO0505341"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 15,
          "ths": 27,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "BAD0705341",
            "nombre": "BASE DE DATOS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "BAD0604341"
            ]
          },
          {
            "codigo": "ESA0704341",
            "nombre": "ESTADÍSTICA APLICADA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESP0605341"
            ]
          },
          {
            "codigo": "PRO0705341",
            "nombre": "PROGRAMACIÓN IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PRO0605341"
            ]
          },
          {
            "codigo": "SID0705341",
            "nombre": "SISTEMAS DIGITALES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ELE0606341"
            ]
          },
          {
            "codigo": "SIS0705341",
            "nombre": "SISTEMAS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SIS0605341"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 14,
          "ths": 24,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "ARC0804341",
            "nombre": "ARQUITECTURA DEL COMPUTADOR",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "SID0705341"
            ]
          },
          {
            "codigo": "CAN0804341",
            "nombre": "CÁLCULO NUMÉRICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0505341"
            ]
          },
          {
            "codigo": "INO0804341",
            "nombre": "INVESTIGACIÓN DE OPERACIONES PARA INGENIEROS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ALL0304341"
            ]
          },
          {
            "codigo": "MEF0805341",
            "nombre": "MECÁNICA DE FLUIDOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MER0505341"
            ]
          },
          {
            "codigo": "SIS0805341",
            "nombre": "SISTEMAS III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "BAD0705341",
              "SIS0705341"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "123 U.C."
            ]
          },
          {
            "codigo": "INE0904341",
            "nombre": "INGENIERÍA ECONÓMICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESA0704341"
            ]
          },
          {
            "codigo": "MEI0904341",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESA0704341"
            ]
          },
          {
            "codigo": "SIC0905341",
            "nombre": "SISTEMAS DE CONTROLES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ELE0606341"
            ]
          },
          {
            "codigo": "SIG0905341",
            "nombre": "SISTEMAS DE INFORMACIÓN GERENCIAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SIS0805341"
            ]
          },
          {
            "codigo": "SIO0904341",
            "nombre": "SISTEMAS OPERATIVOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ARC0804341"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 14,
          "ths": 26,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "HEG1004341",
            "nombre": "HERRAMIENTAS GERENCIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "SIG0905341"
            ]
          },
          {
            "codigo": "MDS1004241",
            "nombre": "METODOLOGÍA DE DESARROLLO DE SOFTWARE",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "RED1005341",
            "nombre": "REDES DE DATOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SIO0904341"
            ]
          },
          {
            "codigo": "SIS1004341",
            "nombre": "SISTEMAS DE SEÑALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ELE0606341"
            ]
          },
          {
            "codigo": "SMI1004341",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904341"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 14,
          "ths": 25,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "ECP1104341",
            "nombre": "EVALUACIÓN Y CONTROL DE PROYECTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INE0904341"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "INT1105341",
            "nombre": "INTRODUCCIÓN A LAS TELECOMUNICACIONES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "RED1005341"
            ]
          },
          {
            "codigo": "PRP1107441",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 0,
            "hp": 7,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "TRI1106341",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004341"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 18,
          "ths": 26,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "AUS1205341",
            "nombre": "AUDITORÍA DE SISTEMAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": "EDP1203341",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "173 U.C."
            ]
          },
          {
            "codigo": "SIO1204341",
            "nombre": "SIMULACIÓN Y OPTIMIZACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ECP1104341"
            ]
          },
          {
            "codigo": "TRI1206441",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106341"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 9,
          "ths": 18,
          "uc": 13
        }
      },
      {
        "titulo": "Sociohumanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "ADR0904341",
            "nombre": "ADMINISTRACIÓN DE REDES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "123 U.C."
            ]
          },
          {
            "codigo": "ROB0904341",
            "nombre": "ROBÓTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "123 U.C."
            ]
          },
          {
            "codigo": "SEI1004341",
            "nombre": "SEGURIDAD INFORMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "SFL1004341",
            "nombre": "SOFTWARE LIBRE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "138 U.C."
            ]
          },
          {
            "codigo": "TEL1104341",
            "nombre": "TELEINFORMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "ingenieria-industrial-28-0",
    "carrera": "Ingeniería Industrial",
    "mencion": null,
    "version": "28-0",
    "aliasCarrera": [
      "Ingeniería Industrial"
    ],
    "tituloOriginal": "PENSUM: INGENIERÍA INDUSTRIAL 28-0",
    "totalUc": 193,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "CEL0104300",
            "nombre": "COMPRENSIÓN Y EXPRESIÓN LINGÜÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "III0103342",
            "nombre": "INTRODUCCIÓN A LA INGENIERÍA INDUSTRIAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "ALD0204341",
            "nombre": "ÁLGEBRA DISCRETA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "DIB0203141",
            "nombre": "DIBUJO I",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "GEA0205341",
            "nombre": "GEOMETRÍA ANALÍTICA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAT0205341",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "QUG0205341",
            "nombre": "QUÍMICA GENERAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 18,
          "ths": 30,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "ALL0304341",
            "nombre": "ÁLGEBRA LINEAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ALD0204341"
            ]
          },
          {
            "codigo": "DII0303142",
            "nombre": "DIBUJO INDUSTRIAL",
            "ht": 0,
            "hp": 3,
            "ths": 3,
            "uc": 1,
            "prelaciones": [
              "DIB0203141"
            ]
          },
          {
            "codigo": "FIS0305342",
            "nombre": "FÍSICA I + LABORATORIO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0205341"
            ]
          },
          {
            "codigo": "INI0304341",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAT0305341",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0205341"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 13,
          "ths": 23,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "FIS0405342",
            "nombre": "FÍSICA II + LABORATORIO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FIS0305342"
            ]
          },
          {
            "codigo": "INI0404341",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304341"
            ]
          },
          {
            "codigo": "MAT0405341",
            "nombre": "MATEMÁTICA III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0305341"
            ]
          },
          {
            "codigo": "MER0405342",
            "nombre": "MECÁNICA RACIONAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FIS0305342"
            ]
          },
          {
            "codigo": "PRO0405341",
            "nombre": "PROGRAMACIÓN I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ALD0204341"
            ]
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 14,
          "ths": 28,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "ELE0506342",
            "nombre": "ELECTROTECNIA + LABORATORIO",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "FIS0405342"
            ]
          },
          {
            "codigo": "ESP0505342",
            "nombre": "ESTADÍSTICA Y PROBABILIDADES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0405341"
            ]
          },
          {
            "codigo": "INI0504341",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0404341"
            ]
          },
          {
            "codigo": "MAT0505341",
            "nombre": "MATEMÁTICA IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0405341"
            ]
          },
          {
            "codigo": "MEF0505342",
            "nombre": "MECÁNICA DE FLUIDOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MER0405342"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 15,
          "ths": 27,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "COE0606342",
            "nombre": "CONVERSIÓN DE ENERGÍA I + LABORATORIO",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "FIS0405342"
            ]
          },
          {
            "codigo": "ESA0604342",
            "nombre": "ESTADÍSTICA APLICADA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESP0505342"
            ]
          },
          {
            "codigo": "GET0604342",
            "nombre": "GESTIÓN TECNOLÓGICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TED0606342",
            "nombre": "TÉCNICAS DIGITALES",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "ELE0506342"
            ]
          },
          {
            "codigo": "TEM0604342",
            "nombre": "TECNOLOGÍA DE LOS MATERIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 14,
          "ths": 24,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "CAN0704342",
            "nombre": "CÁLCULO NUMÉRICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0505341"
            ]
          },
          {
            "codigo": "COE0706342",
            "nombre": "CONVERSIÓN DE ENERGÍA II + LABORATORIO",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "COE0606342"
            ]
          },
          {
            "codigo": "FDM0704342",
            "nombre": "FUNDAMENTOS DE DISEÑO MECÁNICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TED0606342"
            ]
          },
          {
            "codigo": "INO0704342",
            "nombre": "INVESTIGACIÓN DE OPERACIONES PARA INGENIEROS",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "ALL0304341"
            ]
          },
          {
            "codigo": "TER0704342",
            "nombre": "TERMODINÁMICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TEM0604342"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 14,
          "ths": 24,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "COC0804342",
            "nombre": "CONTROL DE LA CALIDAD",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INO0704342"
            ]
          },
          {
            "codigo": "COP0804342",
            "nombre": "CONTROL DE PRODUCCIÓN I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COE0706342"
            ]
          },
          {
            "codigo": "PCP0804342",
            "nombre": "PLANIFICACIÓN Y CONTROLES DE PROCESOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COE0706342"
            ]
          },
          {
            "codigo": "PIA0804342",
            "nombre": "PROCESOS INDUSTRIALES ADMINISTRATIVOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INO0704342"
            ]
          },
          {
            "codigo": "PRM0804342",
            "nombre": "PROCESOS MANUFACTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TER0704342"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "COP0904342",
            "nombre": "CONTROL DE PRODUCCIÓN II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COP0804342"
            ]
          },
          {
            "codigo": "DII0904342",
            "nombre": "DIRECCIÓN INDUSTRIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PCP0804342"
            ]
          },
          {
            "codigo": "INE0904341",
            "nombre": "INGENIERÍA ECONÓMICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PRM0804342"
            ]
          },
          {
            "codigo": "INM0905342",
            "nombre": "INGENIERÍA DE MÉTODOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PIA0804342"
            ]
          },
          {
            "codigo": "MEI0904341",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESA0604342"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 11,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "DIP1006342",
            "nombre": "DISEÑO DE PLANTAS + LABORATORIO",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "COP0904342"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GEE1004342",
            "nombre": "GERENCIA EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INE0904341"
            ]
          },
          {
            "codigo": "PRP1007442",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "149 U.C."
            ]
          },
          {
            "codigo": "SMI1004342",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904341"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 16,
          "ths": 25,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "ADP1104342",
            "nombre": "ADMINISTRACIÓN DE PERSONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "COC0804342"
            ]
          },
          {
            "codigo": "ECP1104341",
            "nombre": "EVALUACIÓN Y CONTROL DE PROYECTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "165 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAM1104342",
            "nombre": "MANEJO DE MATERIALES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "GEE1004342"
            ]
          },
          {
            "codigo": "TRI1106342",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004342"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EDP1203341",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "165 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HSI1204342",
            "nombre": "HIGIENE Y SEGURIDAD INDUSTRIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADP1104342"
            ]
          },
          {
            "codigo": "TRI1206442",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106342"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 8,
          "ths": 17,
          "uc": 13
        }
      },
      {
        "titulo": "Electiva Socio Humanística / Sociohumanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva Profesional",
        "trimestre": null,
        "materias": [
          {
            "codigo": "ADR0904341",
            "nombre": "ADMINISTRACIÓN DE REDES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "165 U.C."
            ]
          },
          {
            "codigo": "CBA1204342",
            "nombre": "COSTOS BASADOS EN ACTIVIDADES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "149 U.C."
            ]
          },
          {
            "codigo": "GAC1004342",
            "nombre": "GERENCIA Y ADMINISTRACIÓN DE CONTRATOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "134 U.C."
            ]
          },
          {
            "codigo": "INE1204342",
            "nombre": "INICIATIVA EMPRESARIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "134 U.C."
            ]
          },
          {
            "codigo": "ROB0904341",
            "nombre": "ROBÓTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "134 U.C."
            ]
          },
          {
            "codigo": "TEL1104341",
            "nombre": "TELEINFORMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "165 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "licenciatura-en-artes-diseno-grafico-15-6",
    "carrera": "Licenciatura en Artes",
    "mencion": "Diseño Gráfico",
    "version": "15-6",
    "aliasCarrera": [
      "Licenciatura en Artes",
      "Artes, mención Diseño Gráfico",
      "Artes"
    ],
    "tituloOriginal": "PENSUM: LICENCIATURA EN ARTES (DISEÑO GRÁFICO) (TRIM) 15-6",
    "totalUc": 172,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102160",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FC0104360",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GL0104360",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IM0104360",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104360",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TE0104360",
            "nombre": "TÉCNICAS DE ESTUDIOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 12,
          "ths": 22,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AS0204360",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GA0204340",
            "nombre": "GEOMETRÍA APLICADA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IM0104360"
            ]
          },
          {
            "codigo": "IAP0205340",
            "nombre": "INTRODUCCIÓN A LAS ARTES PLÁSTICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IDG0205340",
            "nombre": "INTRODUCCIÓN AL DISEÑO GRÁFICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ITI0104360"
            ]
          },
          {
            "codigo": "IR0204360",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "D10404340",
            "nombre": "DIBUJO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HDA0302240",
            "nombre": "HISTORIA DEL ARTE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "IAP0205340"
            ]
          },
          {
            "codigo": "I10304340",
            "nombre": "INGLÉS I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SI0303240",
            "nombre": "SEMIOLOGÍA DE LA IMAGEN",
            "ht": 2,
            "hp": 1,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "TF0304340",
            "nombre": "TEORÍA DE LA FORMA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "GA0204340"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 7,
          "ths": 19,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402260",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DIB0404340",
            "nombre": "DIBUJO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "D10404340"
            ]
          },
          {
            "codigo": "EXG0404340",
            "nombre": "EXPRESIÓN GRÁFICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SDA0402240",
            "nombre": "SOCIOLOGÍA DEL ARTE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "HDA0302240"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "TEC0404340",
            "nombre": "TEORÍA DEL COLOR",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 6,
          "ths": 18,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "ART0504340",
            "nombre": "ARTE Y DISEÑO TRIDIMENSIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TF0304340"
            ]
          },
          {
            "codigo": "ASA0502240",
            "nombre": "ARTE EN EL SIGLO XX I",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "SDA0402240"
            ]
          },
          {
            "codigo": "DIB0504340",
            "nombre": "DIBUJO III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DIB0404340"
            ]
          },
          {
            "codigo": "EXG0504340",
            "nombre": "EXPRESIÓN GRÁFICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EXG0404340"
            ]
          },
          {
            "codigo": "PCR0503240",
            "nombre": "PSICOLOGÍA DE LA CREATIVIDAD",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 6,
          "ths": 19,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "ASA0602240",
            "nombre": "ARTE EN EL SIGLO XX II",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "ASA0502240"
            ]
          },
          {
            "codigo": "DGR0605440",
            "nombre": "DISEÑO GRÁFICO I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 4,
            "prelaciones": [
              "DIB0504340"
            ]
          },
          {
            "codigo": "FOT0604340",
            "nombre": "FOTOGRAFÍA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ING0604340",
            "nombre": "INGLÉS II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "I10304340"
            ]
          },
          {
            "codigo": "PCO0603340",
            "nombre": "PSICOLOGÍA DE LA COMUNICACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "PCR0503240"
            ]
          },
          {
            "codigo": "RGR0603240",
            "nombre": "REPRESENTACIÓN GRÁFICA I",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "EXG0504340"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 9,
          "ths": 21,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "ASX0702240",
            "nombre": "ARTE EN EL SIGLO XX VZLA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "ASA0602240"
            ]
          },
          {
            "codigo": "DGR0705440",
            "nombre": "DISEÑO GRÁFICO II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 4,
            "prelaciones": [
              "DGR0605440"
            ]
          },
          {
            "codigo": "FOT0704340",
            "nombre": "FOTOGRAFÍA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FOT0604340"
            ]
          },
          {
            "codigo": "ICC0702290",
            "nombre": "INTRODUCCIÓN AL CONOCIMIENTO CIENTÍFICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "TE0104360"
            ]
          },
          {
            "codigo": "ING0704340",
            "nombre": "INGLÉS III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ING0604340"
            ]
          },
          {
            "codigo": "RGR0703240",
            "nombre": "REPRESENTACIÓN GRÁFICA II",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "RGR0603240"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 9,
          "ths": 20,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "DGR0805440",
            "nombre": "DISEÑO GRÁFICO III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 4,
            "prelaciones": [
              "DGR0705440"
            ]
          },
          {
            "codigo": "FDE0804390",
            "nombre": "FUNDAMENTOS DE ESTADÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PAU0804340",
            "nombre": "PRODUCCIÓN AUDIOVISUAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FOT0704340"
            ]
          },
          {
            "codigo": "RGR0803240",
            "nombre": "REPRESENTACIÓN GRÁFICA III",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "RGR0703240"
            ]
          },
          {
            "codigo": "SIM0803240",
            "nombre": "SISTEMAS DE IMPRESIÓN I",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 11,
          "ths": 19,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "DGR0905440",
            "nombre": "DISEÑO GRÁFICO IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 4,
            "prelaciones": [
              "DGR0805440"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "110 U.C."
            ]
          },
          {
            "codigo": "MDI0904390",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FDE0804390"
            ]
          },
          {
            "codigo": "PME0903340",
            "nombre": "PUBLICIDAD Y MERCADEO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "PAU0804340"
            ]
          },
          {
            "codigo": "SIM0903340",
            "nombre": "SISTEMAS DE IMPRESIÓN II",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "SIM0803240"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 9,
          "ths": 19,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "DGR1005440",
            "nombre": "DISEÑO GRÁFICO V",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 4,
            "prelaciones": [
              "DGR0905440"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "124 U.C."
            ]
          },
          {
            "codigo": "ILU1004340",
            "nombre": "ILUSTRACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DIB0504340"
            ]
          },
          {
            "codigo": null,
            "nombre": "SEMINARIO (MODALIDADES DE GRADO)",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SET1004390",
            "nombre": "SEÑALÉTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PME0903340"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 10,
          "ths": 21,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SEMI01"
            ]
          },
          {
            "codigo": "MPU1105440",
            "nombre": "MERCADEO PUBLICITARIO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 4,
            "prelaciones": [
              "DGR1005440"
            ]
          }
        ],
        "totales": {
          "ht": 4,
          "hp": 7,
          "ths": 11,
          "uc": 7
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "ETD1203340",
            "nombre": "ÉTICA Y DEONTOLOGÍA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "MODALIDAD DE GRADO II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MODGR01"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 6,
          "ths": 13,
          "uc": 9
        }
      },
      {
        "titulo": "Seminario (Modalidades de Grado)",
        "trimestre": null,
        "materias": [
          {
            "codigo": "SMF1003340",
            "nombre": "SEMINARIO METODOLÓGICO DE PROYECTO FACTIBLE EMPRENDIMIENTO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMI1003340",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 3,
            "hp": 1,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          },
          {
            "codigo": "SMP1003340",
            "nombre": "SEMINARIO METODOLÓGICO DE PASANTÍA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "MDI0904390"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado I",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1106340",
            "nombre": "PROYECTO FACTIBLE I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMF1003340"
            ]
          },
          {
            "codigo": "MGI1106340",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1003340"
            ]
          },
          {
            "codigo": "MGP1106340",
            "nombre": "PASANTÍA I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMP1003340"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Modalidad de Grado II",
        "trimestre": null,
        "materias": [
          {
            "codigo": "MGF1206340",
            "nombre": "PROYECTO FACTIBLE II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGF1106340"
            ]
          },
          {
            "codigo": "MGI1206340",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGI1106340"
            ]
          },
          {
            "codigo": "MGP1206340",
            "nombre": "PASANTÍA II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "MGP1106340"
            ]
          }
        ],
        "totales": null
      },
      {
        "titulo": "Sociohumanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "DPL0302260",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402260",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502260",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTC0302260",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402260",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPC0502260",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "DPW0904390",
            "nombre": "DISEÑO DE PÁGINA WEB",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "110 U.C."
            ]
          },
          {
            "codigo": "EAD1204390",
            "nombre": "ESTÉTICA EN EL ARTE Y DAÑO GRÁFICO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "FVP1204390",
            "nombre": "FOTOGRAFÍA Y VIDEO PARA LA PUBLICIDAD",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "LAR1004390",
            "nombre": "LITERATURA Y ARTE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "124 U.C."
            ]
          },
          {
            "codigo": "LTG1004390",
            "nombre": "LETTERING",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "124 U.C."
            ]
          },
          {
            "codigo": "MAC1004390",
            "nombre": "FORMA Y FUNCIÓN: LA DICOTOMÍA DEL DISEÑO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "124 U.C."
            ]
          },
          {
            "codigo": "MAC1204390",
            "nombre": "EL MOVIMIENTO: ARTE CINÉTICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "156 U.C."
            ]
          },
          {
            "codigo": "OPP0904390",
            "nombre": "ORATORIA Y PROYECCIÓN PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PPU0904390",
            "nombre": "PROMOCIÓN PUBLICITARIA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "110 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "licenciatura-en-artes-diseno-grafico-15-7",
    "carrera": "Licenciatura en Artes",
    "mencion": "Diseño Gráfico",
    "version": "15-7",
    "aliasCarrera": [
      "Licenciatura en Artes",
      "Artes, mención Diseño Gráfico",
      "Artes"
    ],
    "tituloOriginal": "PENSUM: LICENCIATURA EN ARTES (DISEÑO GRÁFICO) (TRIM) 15-7",
    "totalUc": 185,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IAP0103332",
            "nombre": "INTRODUCCIÓN A LAS ARTES PLÁSTICAS",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GEA0204232",
            "nombre": "GEOMETRÍA APLICADA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "IDG0205332",
            "nombre": "INTRODUCCIÓN AL DISEÑO GRÁFICO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "IAP0103332",
              "ITI0104300"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TFC0204332",
            "nombre": "TEORÍA DE LA FORMA Y EL COLOR I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IAP0103332"
            ]
          },
          {
            "codigo": "TIP0204232",
            "nombre": "TIPOGRAFÍA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "IAP0103332"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 15,
          "ths": 25,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "DIB0304232",
            "nombre": "DIBUJO I",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "GEA0204232"
            ]
          },
          {
            "codigo": "DIG0305332",
            "nombre": "DISEÑO GRÁFICO I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "IDG0205332"
            ]
          },
          {
            "codigo": "EXG0304332",
            "nombre": "EXPRESIÓN GRÁFICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "IDG0205332"
            ]
          },
          {
            "codigo": "INI0304332",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SEI0304232",
            "nombre": "SEMIOLOGÍA DE LA IMAGEN",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "TFC0304332",
            "nombre": "TEORÍA DE LA FORMA Y EL COLOR II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TFC0204332"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 15,
          "ths": 27,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DIB0404232",
            "nombre": "DIBUJO II",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DIB0304232"
            ]
          },
          {
            "codigo": "DIG0405332",
            "nombre": "DISEÑO GRÁFICO II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DIG0305332"
            ]
          },
          {
            "codigo": "EXG0404332",
            "nombre": "EXPRESIÓN GRÁFICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EXG0304332"
            ]
          },
          {
            "codigo": "HAD0402232",
            "nombre": "HISTORIA DEL ARTE Y DISEÑO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "SEI0304232"
            ]
          },
          {
            "codigo": "INI0404332",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304332"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 10,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "ADT0504232",
            "nombre": "ARTE Y DISEÑO TRIDIMENSIONAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "TFC0304332"
            ]
          },
          {
            "codigo": "DIA0504232",
            "nombre": "DIBUJO ANATÓMICO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DIB0404232"
            ]
          },
          {
            "codigo": "DIG0505332",
            "nombre": "DISEÑO GRÁFICO III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DIG0405332"
            ]
          },
          {
            "codigo": "INI0504332",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0404332"
            ]
          },
          {
            "codigo": "MAA0504332",
            "nombre": "MATEMÁTICA APLICADA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "GEA0204232"
            ]
          },
          {
            "codigo": "SAD0502232",
            "nombre": "SOCIOLOGÍA DEL ARTE Y DEL DISEÑO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "HAD0402232"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 13,
          "ths": 25,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "ADC0604332",
            "nombre": "ARTE Y DISEÑO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ADT0504232"
            ]
          },
          {
            "codigo": "DIA0604232",
            "nombre": "DIBUJO DE ANIMACIÓN",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DIA0504232"
            ]
          },
          {
            "codigo": "DIG0605332",
            "nombre": "DISEÑO GRÁFICO IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DIG0505332"
            ]
          },
          {
            "codigo": "FOT0604232",
            "nombre": "FOTOGRAFÍA I",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "70 U.C."
            ]
          },
          {
            "codigo": "FUM0604232",
            "nombre": "FUNDAMENTOS DE MERCADO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "MAA0504332"
            ]
          },
          {
            "codigo": "PSC0603332",
            "nombre": "PSICOLOGÍA DE LA CREATIVIDAD",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "70 U.C."
            ]
          },
          {
            "codigo": "REG0604232",
            "nombre": "REPRESENTACIÓN GRÁFICA I",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "EXG0404332"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 17,
          "ths": 28,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "ACV0703232",
            "nombre": "ARTE Y DISEÑO CONTEMPORÁNEO VENEZOLANO",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "ADC0604332"
            ]
          },
          {
            "codigo": "DIG0705332",
            "nombre": "DISEÑO GRÁFICO V",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DIG0605332"
            ]
          },
          {
            "codigo": "FOT0704232",
            "nombre": "FOTOGRAFÍA II",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "FOT0604232"
            ]
          },
          {
            "codigo": "ILU0704232",
            "nombre": "ILUSTRACIÓN",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "DIA0604232"
            ]
          },
          {
            "codigo": "PUM0704332",
            "nombre": "PUBLICIDAD Y MERCADEO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FUM0604232"
            ]
          },
          {
            "codigo": "REG0704232",
            "nombre": "REPRESENTACIÓN GRÁFICA II",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "REG0604232"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 16,
          "ths": 24,
          "uc": 14
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "FUE0804332",
            "nombre": "FUNDAMENTOS DE ESTADÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IDW0805332",
            "nombre": "INTRODUCCIÓN AL DISEÑO WEB",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DIG0705332"
            ]
          },
          {
            "codigo": "PAV0805332",
            "nombre": "PRODUCCIÓN AUDIOVISUAL I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FOT0704232"
            ]
          },
          {
            "codigo": "PUM0804332",
            "nombre": "PUBLICIDAD Y MERCADEO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PUM0704332"
            ]
          },
          {
            "codigo": "REG0804232",
            "nombre": "REPRESENTACIÓN GRÁFICA III",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "REG0704232"
            ]
          },
          {
            "codigo": "SEÑ0804232",
            "nombre": "SEÑALÉTICA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "ILU0704232"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 16,
          "ths": 26,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "DIW0905332",
            "nombre": "DISEÑO WEB",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "IDW0805332"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          },
          {
            "codigo": "MEI0904332",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FUE0804332"
            ]
          },
          {
            "codigo": "PAV0905332",
            "nombre": "PRODUCCIÓN AUDIOVISUAL II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PAV0805332"
            ]
          },
          {
            "codigo": "SII0905332",
            "nombre": "SISTEMAS DE IMPRESIÓN I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "REG0804232"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 13,
          "ths": 23,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "134 U.C."
            ]
          },
          {
            "codigo": "PRP1007432",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 0,
            "hp": 7,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "134 U.C."
            ]
          },
          {
            "codigo": "SII1005332",
            "nombre": "SISTEMAS DE IMPRESIÓN II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "SII0905332"
            ]
          },
          {
            "codigo": "SMI1004332",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904332"
            ]
          }
        ],
        "totales": {
          "ht": 6,
          "hp": 14,
          "ths": 20,
          "uc": 13
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "DIA1105332",
            "nombre": "DISEÑO ARQUITECTÓNICO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "149 U.C."
            ]
          },
          {
            "codigo": "DIE1104232",
            "nombre": "DISEÑO DE EXTERIORES",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "149 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "149 U.C."
            ]
          },
          {
            "codigo": "TDP1105232",
            "nombre": "TALLER DE DISEÑO PUBLICITARIO",
            "ht": 1,
            "hp": 4,
            "ths": 5,
            "uc": 2,
            "prelaciones": [
              "PUM0804332"
            ]
          },
          {
            "codigo": "TRI1106332",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004332"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 16,
          "ths": 24,
          "uc": 13
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EDP1204332",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "162 U.C."
            ]
          },
          {
            "codigo": "TDD1205332",
            "nombre": "TALLER DE DISEÑO DIGITAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DIW0905332"
            ]
          },
          {
            "codigo": "TRI1206432",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106332"
            ]
          }
        ],
        "totales": {
          "ht": 6,
          "hp": 9,
          "ths": 15,
          "uc": 10
        }
      },
      {
        "titulo": "Sociohumanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "EME1104332",
            "nombre": "EMPAQUES Y EMBALAJE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "149 U.C."
            ]
          },
          {
            "codigo": "FVP1104332",
            "nombre": "FOTOGRAFÍA Y VIDEO PARA LA PUBLICIDAD",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "149 U.C."
            ]
          },
          {
            "codigo": "MEC1004332",
            "nombre": "MARKETING PARA EMPRENDEDORES CREATIVOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "134 U.C."
            ]
          },
          {
            "codigo": "OPP0904332",
            "nombre": "ORATORIA Y PROYECCIÓN PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "118 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "licenciatura-en-educacion-integral",
    "carrera": "Licenciatura en Educación Integral",
    "mencion": null,
    "version": null,
    "aliasCarrera": [
      "Licenciatura en Educación Integral",
      "Educación Integral"
    ],
    "tituloOriginal": "PENSUM DE ESTUDIOS: CARRERA DE LICENCIATURA EDUCACIÓN INTEGRAL",
    "totalUc": null,
    "grupos": [
      {
        "titulo": "Primer Trimestre",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FUE0103332",
            "nombre": "FUNDAMENTOS DE LA EDUCACIÓN",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Segundo Trimestre",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "LEE0205332",
            "nombre": "LENGUA ESPAÑOLA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "GRL0104300"
            ]
          },
          {
            "codigo": "PSG0204332",
            "nombre": "PSICOLOGÍA GENERAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CPP0203232",
            "nombre": "CORRIENTES DEL PENSAMIENTO PEDAGÓGICO",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "FUE0103332"
            ]
          },
          {
            "codigo": "MAT0205332",
            "nombre": "MATEMÁTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "EDB0203232",
            "nombre": "EDUCACIÓN BÁSICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": [
              "FUE0103332"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 16,
          "ths": 28,
          "uc": 19
        }
      },
      {
        "titulo": "Tercer Trimestre",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "LEE0305332",
            "nombre": "LENGUA ESPAÑOLA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "LEE0205332"
            ]
          },
          {
            "codigo": "DPC0304332",
            "nombre": "DESARROLLO DE PROCESOS COGNOSCITIVOS",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "PSG0204332"
            ]
          },
          {
            "codigo": "CUR0305332",
            "nombre": "CURRÍCULUM",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "EDB0203232"
            ]
          },
          {
            "codigo": "MAT0305332",
            "nombre": "MATEMÁTICA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0205332"
            ]
          },
          {
            "codigo": "INI0304332",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "HIU0304332",
            "nombre": "HISTORIA UNIVERSAL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 17,
          "ths": 29,
          "uc": 18
        }
      },
      {
        "titulo": "Cuarto Trimestre",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "LEE0405332",
            "nombre": "LECTOESCRITURA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "LEE0305332"
            ]
          },
          {
            "codigo": "PSA0405332",
            "nombre": "PSICOLOGÍA DEL APRENDIZAJE",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DPC0304332"
            ]
          },
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DIG0405332",
            "nombre": "DIDÁCTICA GENERAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CUR0305332"
            ]
          },
          {
            "codigo": "GEO0404232",
            "nombre": "GEOMETRÍA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "MAT0305332"
            ]
          },
          {
            "codigo": "INI0404332",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304332"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 14,
          "ths": 27,
          "uc": 18
        }
      },
      {
        "titulo": "Quinto Trimestre",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "LIH0504332",
            "nombre": "LITERATURA HISPANOAMERICANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "DIP0505332",
            "nombre": "DIDÁCTICA DE PROCESOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "DIG0405332"
            ]
          },
          {
            "codigo": "DIA0504332",
            "nombre": "DIFICULTADES DEL APRENDIZAJE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSA0405332"
            ]
          },
          {
            "codigo": "INI0504332",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0404332"
            ]
          },
          {
            "codigo": "HIV0504332",
            "nombre": "HISTORIA DE VENEZUELA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "HIU0304332"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA SOCIO HUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 11,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Sexto Trimestre",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "LIV0604332",
            "nombre": "LITERATURA VENEZOLANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LIH0504332"
            ]
          },
          {
            "codigo": "CIE0605332",
            "nombre": "CIENCIAS I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAT0305332",
              "AMS0204300"
            ]
          },
          {
            "codigo": "PLE0605332",
            "nombre": "PLANIFICACIÓN EDUCATIVA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CUR0305332"
            ]
          },
          {
            "codigo": "VEC0604332",
            "nombre": "VENEZUELA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "HIV0504332"
            ]
          },
          {
            "codigo": "PEB0602232",
            "nombre": "PENSAMIENTO BOLIVARIANO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "56 U.C. APROB."
            ]
          },
          {
            "codigo": "GEG0604332",
            "nombre": "GEOGRAFÍA GENERAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "56 U.C. APROB."
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 12,
          "ths": 24,
          "uc": 17
        }
      },
      {
        "titulo": "Séptimo Trimestre",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "LII0704332",
            "nombre": "LITERATURA INFANTIL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "LEE0406332"
            ]
          },
          {
            "codigo": "CIE0705332",
            "nombre": "CIENCIAS II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CIE0605332"
            ]
          },
          {
            "codigo": "ERA0705332",
            "nombre": "ESTRATEGIAS Y RECURSOS DE APRENDIZAJE",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "PLE0505332"
            ]
          },
          {
            "codigo": "ESG0704332",
            "nombre": "ESTADÍSTICA GENERAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MAT0305332"
            ]
          },
          {
            "codigo": "GEV0705332",
            "nombre": "GEOGRAFÍA DE VENEZUELA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "GEG0604332"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 13,
          "ths": 23,
          "uc": 15
        }
      },
      {
        "titulo": "Octavo Trimestre",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "PRP0806332",
            "nombre": "PRÁCTICA PROFESIONAL I",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "LII0704332",
              "ERA0705332"
            ]
          },
          {
            "codigo": "EVE0805332",
            "nombre": "EVALUACIÓN EDUCATIVA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ERA0705332"
            ]
          },
          {
            "codigo": "ESA0804332",
            "nombre": "ESTADÍSTICA APLICADA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESG0704332"
            ]
          },
          {
            "codigo": "EDT0805332",
            "nombre": "EDUCACIÓN PARA EL TRABAJO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "56 U.C. APROB."
            ]
          },
          {
            "codigo": "TGE0805332",
            "nombre": "TÉCNICAS DE GRUPO APLICADAS A LA EDUCACIÓN",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ERA0705332"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 14,
          "ths": 23,
          "uc": 14
        }
      },
      {
        "titulo": "Noveno Trimestre",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "ARP0905332",
            "nombre": "ARTES PLÁSTICAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PRP0906332",
            "nombre": "PRÁCTICA PROFESIONAL II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "PRP0806332"
            ]
          },
          {
            "codigo": "GEE0904332",
            "nombre": "GERENCIA EDUCATIVA",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "EVE0805332"
            ]
          },
          {
            "codigo": "MEI0904332",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESA0804332"
            ]
          },
          {
            "codigo": "EVA0905332",
            "nombre": "ENTORNOS VIRTUALES DE APRENDIZAJE",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ERA0705332"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 15,
          "ths": 24,
          "uc": 14
        }
      },
      {
        "titulo": "Décimo Trimestre",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "PRP1008432",
            "nombre": "PRÁCTICA PROFESIONAL III",
            "ht": 2,
            "hp": 6,
            "ths": 8,
            "uc": 4,
            "prelaciones": [
              "PRP0906332"
            ]
          },
          {
            "codigo": "MDE1005332",
            "nombre": "MEDIOS DIGITALES PARA LA EDUCACIÓN",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "EVA0905332"
            ]
          },
          {
            "codigo": "MAE1005332",
            "nombre": "MÚSICA Y ARTES ESCÉNICAS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ARP0905332"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "123 U.C. APROB."
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 14,
          "ths": 22,
          "uc": 13
        }
      },
      {
        "titulo": "Décimo Primer Trimestre",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "PRP1112532",
            "nombre": "PRÁCTICA PROFESIONAL IV",
            "ht": 2,
            "hp": 10,
            "ths": 12,
            "uc": 5,
            "prelaciones": [
              "PRP1008432"
            ]
          },
          {
            "codigo": "PMD1105332",
            "nombre": "PRODUCCIÓN DE MEDIOS DIGITALES",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MDE1005332"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "137 U.C. APRB."
            ]
          }
        ],
        "totales": {
          "ht": 6,
          "hp": 15,
          "ths": 21,
          "uc": 11
        }
      },
      {
        "titulo": "Décimo Segundo Trimestre",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EDP1203332",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "164 U.C. APROB."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "151 U.C. APROB."
            ]
          },
          {
            "codigo": "PRP1210432",
            "nombre": "PRÁCTICA PROFESIONAL V",
            "ht": 2,
            "hp": 8,
            "ths": 10,
            "uc": 4,
            "prelaciones": [
              "PRP1112532"
            ]
          }
        ],
        "totales": {
          "ht": 7,
          "hp": 10,
          "ths": 17,
          "uc": 10
        }
      }
    ]
  },
  {
    "id": "licenciatura-en-turismo",
    "carrera": "Licenciatura en Turismo",
    "mencion": null,
    "version": null,
    "aliasCarrera": [
      "Licenciatura en Turismo",
      "Turismo"
    ],
    "tituloOriginal": "PENSUM DE ESTUDIOS: LICENCIATURA EN TURISMO",
    "totalUc": 186,
    "grupos": [
      {
        "titulo": "Primer Trimestre",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "CEL0104300",
            "nombre": "COMPRENSIÓN Y EXPRESIÓN LINGÜÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "INT0103336",
            "nombre": "INTRODUCCIÓN AL TURISMO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Segundo Trimestre",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "GRE0205336",
            "nombre": "GRAMÁTICA ESPAÑOLA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "CEL0104300"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "SOT0203336",
            "nombre": "SOCIOLOGÍA DEL TURISMO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MAF0205336",
            "nombre": "MATEMÁTICA FINANCIERA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "INA0205336",
            "nombre": "INFORMÁTICA APLICADA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "ITI0104300"
            ]
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 13,
          "ths": 26,
          "uc": 18
        }
      },
      {
        "titulo": "Tercer Trimestre",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "GET0305336",
            "nombre": "GEOGRAFÍA TURÍSTICA",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INT0103336"
            ]
          },
          {
            "codigo": "INI0305336",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CAT0305336",
            "nombre": "CONTABILIDAD APLICADA AL TURISMO",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "MAF0205336"
            ]
          },
          {
            "codigo": "INA0305336",
            "nombre": "INFORMÁTICA APLICADA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INA0205336"
            ]
          },
          {
            "codigo": "FRI0305336",
            "nombre": "FRANCÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 15,
          "ths": 27,
          "uc": 17
        }
      },
      {
        "titulo": "Cuarto Trimestre",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TUN0404336",
            "nombre": "TURISMO NACIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "GET0305336"
            ]
          },
          {
            "codigo": "INI0405336",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INI0305336"
            ]
          },
          {
            "codigo": "PST0403336",
            "nombre": "PSICOLOGÍA DEL TURISMO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "FRI0405336",
            "nombre": "FRANCÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRI0305336"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 10,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Quinto Trimestre",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "TUR0504336",
            "nombre": "TURISMO REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TUN0404336"
            ]
          },
          {
            "codigo": "INI0505336",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INI0405336"
            ]
          },
          {
            "codigo": "PCT0504336",
            "nombre": "PATRIMONIO CULTURAL Y TURISMO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "SOT023336",
              "GET0305336"
            ]
          },
          {
            "codigo": "FRI0505336",
            "nombre": "FRANCÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRI0405336"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 14
        }
      },
      {
        "titulo": "Sexto Trimestre",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "ETT0604336",
            "nombre": "ETNOTURISMO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PCT0504336"
            ]
          },
          {
            "codigo": "TTT0603336",
            "nombre": "TEORÍA Y TÉCNICA DEL TURISMO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "TUR0504336"
            ]
          },
          {
            "codigo": "INI0605336",
            "nombre": "INGLÉS INSTRUMENTAL IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INI0505336"
            ]
          },
          {
            "codigo": "SIT0604336",
            "nombre": "SISTEMAS TURÍSTICOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TUN0404336"
            ]
          },
          {
            "codigo": "FRI0605336",
            "nombre": "FRANCÉS INSTRUMENTAL IV",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "FRI0505336"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 10,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Séptimo Trimestre",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "ESG0705336",
            "nombre": "ESTADÍSTICA GENERAL",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "CPT07040336",
            "nombre": "CIRCUITOS Y PAQUETES TURÍSTICOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TTT0603336"
            ]
          },
          {
            "codigo": "AET0704336",
            "nombre": "ADMINISTRACIÓN DE EMPRESAS TURÍSTICAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INI0704236",
            "nombre": "INGLÉS INSTRUMENTAL V",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "INI0605336"
            ]
          },
          {
            "codigo": "PLT0704336",
            "nombre": "PLANIFICACIÓN TURÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 12,
          "ths": 21,
          "uc": 14
        }
      },
      {
        "titulo": "Octavo Trimestre",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "OEP0804336",
            "nombre": "ORGANIZACIÓN DE EVENTOS Y PROTOCOLO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PLT0604336"
            ]
          },
          {
            "codigo": "TUS0804336",
            "nombre": "TURISMO SUSTENTABLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "CPT07040336"
            ]
          },
          {
            "codigo": "FPT0805336",
            "nombre": "FORMULACIÓN DE PROYECTOS TURÍSTICOS",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "AET0704336"
            ]
          },
          {
            "codigo": "GEA0804336",
            "nombre": "GESTIÓN DE ALOJAMIENTO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "AET0704336"
            ]
          },
          {
            "codigo": "INI0804236",
            "nombre": "INGLÉS INSTRUMENTAL VI",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 2,
            "prelaciones": [
              "INI0704236"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 12,
          "ths": 21,
          "uc": 14
        }
      },
      {
        "titulo": "Noveno Trimestre",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "ARE0904336",
            "nombre": "ANIMACIÓN, RECREACIÓN Y ESPARCIMIENTO TURÍSTICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "OEP0804336"
            ]
          },
          {
            "codigo": "MTD0904336",
            "nombre": "MARKETING TURÍSTICO DIGITAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "FPT0805336"
            ]
          },
          {
            "codigo": "ALI0904336",
            "nombre": "ALEMÁN INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "MEI0904336",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ESG0705336"
            ]
          },
          {
            "codigo": "GCT0904336",
            "nombre": "GESTIÓN DE LA CALIDAD EN TURISMO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PLT0704336"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Décimo Trimestre",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "PRP1007436",
            "nombre": "PRÁCTICA PROFESIONAL",
            "ht": 2,
            "hp": 5,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "128 U.C. APROB."
            ]
          },
          {
            "codigo": "GTH1004336",
            "nombre": "GESTIÓN DE TALENTO HUMANO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PLT0704336"
            ]
          },
          {
            "codigo": "SMI1004336",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904336"
            ]
          },
          {
            "codigo": "ALI1004336",
            "nombre": "ALEMÁN INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "ALI0904336"
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "128 U.C. APROB."
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 13,
          "ths": 23,
          "uc": 16
        }
      },
      {
        "titulo": "Décimo Primer Trimestre",
        "trimestre": 11,
        "materias": [
          {
            "codigo": "TUR1104336",
            "nombre": "TURISMO RECEPTIVO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TUS0804336"
            ]
          },
          {
            "codigo": "LET1103336",
            "nombre": "LEGISLACIÓN TURÍSTICA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "143 U.C. APROB."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "143 U.C. APROB."
            ]
          },
          {
            "codigo": "TRI1106336",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004336"
            ]
          },
          {
            "codigo": "PCP1104336",
            "nombre": "PROMOCIÓN Y COMERCIALIZACIÓN DE PRODUCTOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MTD0904336"
            ]
          }
        ],
        "totales": {
          "ht": 11,
          "hp": 10,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Décimo Segundo Trimestre",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "TRI1208436",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "TRI1106336"
            ]
          },
          {
            "codigo": "TUA1204336",
            "nombre": "TURISMO ALTERNATIVO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PCP1104336"
            ]
          },
          {
            "codigo": "EDP1203336",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "159 U.C. APROB."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA PROFESIONAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "159 U.C. APROB."
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 8,
          "ths": 17,
          "uc": 12
        }
      },
      {
        "titulo": "Electivas Sociohumanísticas",
        "trimestre": null,
        "materias": [
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN LA ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electivas Profesionales",
        "trimestre": null,
        "materias": [
          {
            "codigo": "ECT1004336",
            "nombre": "ECONOMÍA DEL TURISMO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "AGV1004336",
            "nombre": "AGENCIA DE VIAJES",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "IET1104336",
            "nombre": "INNOVACIÓN Y EMPRENDIMIENTO TURÍSTICO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GAB1104336",
            "nombre": "GESTIÓN DE ALIMENTOS Y BEBIDAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GEM1204336",
            "nombre": "GEOGRAFÍA DEL TURISMO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TUU1204336",
            "nombre": "TURISMO UNIVERSAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": null
      }
    ]
  },
  {
    "id": "psicologia-intervencion-social-26-0",
    "carrera": "Psicología",
    "mencion": "Intervención Social",
    "version": "26-0",
    "aliasCarrera": [
      "Psicología",
      "Psicología, mención Intervención Social"
    ],
    "tituloOriginal": "PENSUM: PSICOLOGÍA, MENCIÓN INTERVENCIÓN SOCIAL 26-0",
    "totalUc": 199,
    "grupos": [
      {
        "titulo": "Periodo 1",
        "trimestre": 1,
        "materias": [
          {
            "codigo": "ADR0102100",
            "nombre": "ACTIVIDADES DEPORTIVAS Y RECREATIVAS",
            "ht": 0,
            "hp": 2,
            "ths": 2,
            "uc": 1,
            "prelaciones": []
          },
          {
            "codigo": "FOC0104300",
            "nombre": "FORMACIÓN CIUDADANA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "GRL0104300",
            "nombre": "GRAMÁTICA Y LECTURA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INM0104300",
            "nombre": "INTRODUCCIÓN A LA MATEMÁTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "INP0103335",
            "nombre": "INTRODUCCIÓN A LA PSICOLOGÍA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "ITI0104300",
            "nombre": "INTRODUCCIÓN A LA TECNOLOGÍA DE LA INFORMACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "TEE0104300",
            "nombre": "TÉCNICAS DE ESTUDIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 13,
          "hp": 12,
          "ths": 25,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 2",
        "trimestre": 2,
        "materias": [
          {
            "codigo": "AMS0204300",
            "nombre": "AMBIENTE SOSTENIBLE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "EST0205335",
            "nombre": "ESTADÍSTICA I",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "INM0104300"
            ]
          },
          {
            "codigo": "IDR0204300",
            "nombre": "IDENTIDAD REGIONAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PSG0204335",
            "nombre": "PSICOLOGÍA GENERAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INP0103335"
            ]
          },
          {
            "codigo": "TDS0204335",
            "nombre": "TEORÍA DEL DESARROLLO SOCIAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 11,
          "ths": 21,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 3",
        "trimestre": 3,
        "materias": [
          {
            "codigo": "EST0305335",
            "nombre": "ESTADÍSTICA II",
            "ht": 2,
            "hp": 3,
            "ths": 5,
            "uc": 3,
            "prelaciones": [
              "EST0205335"
            ]
          },
          {
            "codigo": "INI0304335",
            "nombre": "INGLÉS INSTRUMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "NEA0304335",
            "nombre": "NEUROANATOMÍA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": []
          },
          {
            "codigo": "PSG0304335",
            "nombre": "PSICOLOGÍA GENERAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSG0204335"
            ]
          },
          {
            "codigo": "PSS0304335",
            "nombre": "PSICOLOGÍA SOCIAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSG0204335",
              "TDS0204335"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 11,
          "ths": 23,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 4",
        "trimestre": 4,
        "materias": [
          {
            "codigo": "BIO0404335",
            "nombre": "BIOESTADÍSTICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EST0305335"
            ]
          },
          {
            "codigo": "DDD0402200",
            "nombre": "DINÁMICA DEL DESARROLLO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": [
              "TDS0204335"
            ]
          },
          {
            "codigo": "INI0404335",
            "nombre": "INGLÉS INSTRUMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0304335"
            ]
          },
          {
            "codigo": "NEF0404335",
            "nombre": "NEUROFISIOLOGÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "NEA0304335"
            ]
          },
          {
            "codigo": "PSG0404335",
            "nombre": "PSICOLOGÍA GENERAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSG0304335"
            ]
          },
          {
            "codigo": "PSS0404335",
            "nombre": "PSICOLOGÍA SOCIAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSS0304335"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 14,
          "hp": 10,
          "ths": 24,
          "uc": 19
        }
      },
      {
        "titulo": "Periodo 5",
        "trimestre": 5,
        "materias": [
          {
            "codigo": "INI0504335",
            "nombre": "INGLÉS INSTRUMENTAL III",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "INI0404335"
            ]
          },
          {
            "codigo": "NFP0504335",
            "nombre": "NEUROFISIOPATOLOGÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "NEF0404335"
            ]
          },
          {
            "codigo": "PDH0504335",
            "nombre": "PSICOLOGÍA DEL DESARROLLO HUMANO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSS0404335"
            ]
          },
          {
            "codigo": "PIC0504335",
            "nombre": "PSICOLOGÍA DE INTERVENCIÓN COMUNITARIA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DDD0402200"
            ]
          },
          {
            "codigo": "PSP0504335",
            "nombre": "PSICOLOGÍA DE LA PERSONALIDAD I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSG0404335"
            ]
          },
          {
            "codigo": null,
            "nombre": "SOCIOHUMANÍSTICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 10,
          "ths": 22,
          "uc": 17
        }
      },
      {
        "titulo": "Periodo 6",
        "trimestre": 6,
        "materias": [
          {
            "codigo": "PDH0604335",
            "nombre": "PSICOLOGÍA DEL DESARROLLO HUMANO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PDH0504335"
            ]
          },
          {
            "codigo": "PSA0604335",
            "nombre": "PSICOLOGÍA DEL APRENDIZAJE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSG0404335"
            ]
          },
          {
            "codigo": "PSI0604335",
            "nombre": "PSICOPATOLOGÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "NFP0504335"
            ]
          },
          {
            "codigo": "PSM0604335",
            "nombre": "PSICOMETRÍA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "BIO0404335"
            ]
          },
          {
            "codigo": "PSP0604335",
            "nombre": "PSICOLOGÍA DE LA PERSONALIDAD II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSP0504335"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 7",
        "trimestre": 7,
        "materias": [
          {
            "codigo": "PEX0704335",
            "nombre": "PSICOLOGÍA EXPERIMENTAL I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "BIO0404335"
            ]
          },
          {
            "codigo": "PSC0704335",
            "nombre": "PSICOLOGÍA CLÍNICA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSI0604335",
              "PSP0604335"
            ]
          },
          {
            "codigo": "PSD0704335",
            "nombre": "PSICOLOGÍA DEL DEPORTE",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "NEF0404335"
            ]
          },
          {
            "codigo": "PSM0704335",
            "nombre": "PSICOMETRÍA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSM0604335"
            ]
          },
          {
            "codigo": "PSS0704335",
            "nombre": "PSICOLOGÍA SOCIOEDUCATIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PDH0604335"
            ]
          }
        ],
        "totales": {
          "ht": 10,
          "hp": 10,
          "ths": 20,
          "uc": 15
        }
      },
      {
        "titulo": "Periodo 8",
        "trimestre": 8,
        "materias": [
          {
            "codigo": "CRI0803335",
            "nombre": "CRIMINOLOGÍA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "PSC0704335"
            ]
          },
          {
            "codigo": "DSC0804335",
            "nombre": "DESARROLLO SOCIAL CONTEMPORÁNEO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSS0404335"
            ]
          },
          {
            "codigo": "PCI0804335",
            "nombre": "PSICOLOGÍA CLÍNICA INFANTO-JUVENIL",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSC0704335"
            ]
          },
          {
            "codigo": "PEX0804335",
            "nombre": "PSICOLOGÍA EXPERIMENTAL II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PEX0704335"
            ]
          },
          {
            "codigo": "SAL0804335",
            "nombre": "SALUD LABORAL",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSC0704335"
            ]
          },
          {
            "codigo": "TEE0804335",
            "nombre": "TÉCNICAS DE ENTREVISTAS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSC0704335"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 11,
          "ths": 23,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 9",
        "trimestre": 9,
        "materias": [
          {
            "codigo": "EVP0904335",
            "nombre": "EVALUACIÓN PSICOLÓGICA I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PSM0704335"
            ]
          },
          {
            "codigo": "MEI0904335",
            "nombre": "METODOLOGÍA DE LA INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PEX0804335"
            ]
          },
          {
            "codigo": "PCA0904335",
            "nombre": "PSICOLOGÍA CLÍNICA DEL ADULTO",
            "ht": 1,
            "hp": 3,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "PCI0804335"
            ]
          },
          {
            "codigo": "PSI0903335",
            "nombre": "PSICOLOGÍA JURÍDICA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "CRI0803335"
            ]
          },
          {
            "codigo": "TEL0904335",
            "nombre": "TELEPSICOLOGÍA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TEE0804335"
            ]
          },
          {
            "codigo": "TTG0904335",
            "nombre": "TEORÍA Y TÉCNICAS DE GRUPO I",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TEE0804335"
            ]
          }
        ],
        "totales": {
          "ht": 12,
          "hp": 11,
          "ths": 23,
          "uc": 18
        }
      },
      {
        "titulo": "Periodo 10",
        "trimestre": 10,
        "materias": [
          {
            "codigo": "DEC1004335",
            "nombre": "DESARROLLO COMUNITARIO",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "DSC0804335"
            ]
          },
          {
            "codigo": "PAP1004335",
            "nombre": "PRIMEROS AUXILIOS PSICOLÓGICOS",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TEL0904335"
            ]
          },
          {
            "codigo": "PPI1007435",
            "nombre": "PRÁCTICA PROFESIONAL INFANTO-JUVENIL",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "PCA0904335",
              "TEE0804335"
            ]
          },
          {
            "codigo": "SMI1004335",
            "nombre": "SEMINARIO METODOLÓGICO DE INVESTIGACIÓN",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "MEI0904335"
            ]
          },
          {
            "codigo": "TTG1004335",
            "nombre": "TEORÍA Y TÉCNICAS DE GRUPO II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "TTG0904335"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 14,
          "ths": 23,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 11",
        "trimestre": 11,
        "materias": [
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "153 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "153 U.C."
            ]
          },
          {
            "codigo": "EVP1104335",
            "nombre": "EVALUACIÓN PSICOLÓGICA II",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "EVP0904335"
            ]
          },
          {
            "codigo": "PPA1107435",
            "nombre": "PRÁCTICA PROFESIONAL ADULTO",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "PPI1007435"
            ]
          },
          {
            "codigo": "TRI1106335",
            "nombre": "TRABAJO DE INVESTIGACIÓN I",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 3,
            "prelaciones": [
              "SMI1004335"
            ]
          }
        ],
        "totales": {
          "ht": 9,
          "hp": 16,
          "ths": 25,
          "uc": 16
        }
      },
      {
        "titulo": "Periodo 12",
        "trimestre": 12,
        "materias": [
          {
            "codigo": "EDP1203335",
            "nombre": "ÉTICA Y DEONTOLOGÍA PROFESIONAL",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "169 U.C."
            ]
          },
          {
            "codigo": null,
            "nombre": "ELECTIVA",
            "ht": 2,
            "hp": 2,
            "ths": 4,
            "uc": 3,
            "prelaciones": [
              "169 U.C."
            ]
          },
          {
            "codigo": "PPC1207435",
            "nombre": "PRÁCTICA PROFESIONAL COMUNITARIA",
            "ht": 1,
            "hp": 6,
            "ths": 7,
            "uc": 4,
            "prelaciones": [
              "DEC1004335",
              "PPA1107435"
            ]
          },
          {
            "codigo": "TRI1206435",
            "nombre": "TRABAJO DE INVESTIGACIÓN II",
            "ht": 2,
            "hp": 4,
            "ths": 6,
            "uc": 4,
            "prelaciones": [
              "TRI1106335"
            ]
          }
        ],
        "totales": {
          "ht": 8,
          "hp": 12,
          "ths": 20,
          "uc": 14
        }
      },
      {
        "titulo": "Sociohumanística",
        "trimestre": null,
        "materias": [
          {
            "codigo": "BIP0302200",
            "nombre": "BIENESTAR PSICOLÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "DPL0302200",
            "nombre": "DESARROLLO DEL PENSAMIENTO LÓGICO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ECC0402200",
            "nombre": "ÉTICA CRISTIANA Y COMUNICACIÓN",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "ESC0402200",
            "nombre": "ESTRUCTURA SOCIAL CONTEMPORÁNEA DE VENEZUELA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "GDR0502200",
            "nombre": "GERENCIA Y DESARROLLO REGIONAL",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HAT0302200",
            "nombre": "HERRAMIENTAS Y APLICACIONES TECNOLÓGICAS PARA EL APRENDIZAJE",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "HTE0302200",
            "nombre": "HOMBRE Y TECNOLOGÍA EN ÉPOCA CONTEMPORÁNEA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "LSP0402200",
            "nombre": "LIDERAZGO SOCIAL Y POLÍTICO CONTEMPORÁNEO EN LATINOAMÉRICA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "NIM0303200",
            "nombre": "NIVELACIÓN MATEMÁTICA",
            "ht": 1,
            "hp": 2,
            "ths": 3,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PPS0502200",
            "nombre": "PENSAMIENTO POLÍTICO Y SOCIAL LATINOAMERICANO CONTEMPORÁNEO",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          },
          {
            "codigo": "PSP0302200",
            "nombre": "PSICOLOGÍA POSITIVA",
            "ht": 2,
            "hp": 0,
            "ths": 2,
            "uc": 2,
            "prelaciones": []
          }
        ],
        "totales": null
      },
      {
        "titulo": "Electiva",
        "trimestre": null,
        "materias": [
          {
            "codigo": "EPT113335",
            "nombre": "EVALUACIÓN PSICOLÓGICA DEL TALENTO HUMANO",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "153 U.C."
            ]
          },
          {
            "codigo": "MRC1203335",
            "nombre": "MEDIACIÓN Y RESOLUCIÓN DE CONFLICTOS EN CONTEXTOS SOCIALES",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "169 U.C."
            ]
          },
          {
            "codigo": "PAM1103335",
            "nombre": "PSICOLOGÍA DEL ADULTO MAYOR",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "153 U.C."
            ]
          },
          {
            "codigo": "PCC1203335",
            "nombre": "PSICOLOGÍA CLÍNICA COMUNITARIA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "169 U.C."
            ]
          },
          {
            "codigo": "PSS1103335",
            "nombre": "PSICOLOGÍA DE LA SALUD",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "153 U.C."
            ]
          },
          {
            "codigo": "TEP1103335",
            "nombre": "TERAPIA DE PAREJA",
            "ht": 3,
            "hp": 0,
            "ths": 3,
            "uc": 3,
            "prelaciones": [
              "153 U.C."
            ]
          }
        ],
        "totales": null
      }
    ]
  }
];
