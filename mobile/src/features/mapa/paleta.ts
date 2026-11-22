import type { TipoLugar } from './types';

/**
 * Tintes arquitectónicos del mapa isométrico y sus chips/tarjetas en UI.
 * Hex puros (sin importar `@/shared/ui`) para poder compartir este módulo
 * con el script generador en Node.
 *
 * Mantiene `#0D4D98` como azul de marca y excluye `#FF7A00` (exclusivo de
 * notificaciones según STYLE.md).
 */
export interface EstiloLugar {
  techo: string;
  muroIzq: string;
  muroDer: string;
  relleno: string;
  tinta: string;
}

export const PALETA_LUGAR: Record<TipoLugar, EstiloLugar> = {
  AULA: {
    techo: '#4F86D8',
    muroIzq: '#3B6CB7',
    muroDer: '#284E8C',
    relleno: '#DBEAFE',
    tinta: '#0D4D98',
  },
  LABORATORIO: {
    techo: '#8B6CE0',
    muroIzq: '#6D4FC2',
    muroDer: '#4E3596',
    relleno: '#EDE9FE',
    tinta: '#5B21B6',
  },
  SALA: {
    techo: '#2EA89A',
    muroIzq: '#22857A',
    muroDer: '#17635B',
    relleno: '#CCFBF1',
    tinta: '#115E59',
  },
  ADMINISTRATIVO: {
    techo: '#647A96',
    muroIzq: '#4D617B',
    muroDer: '#36475D',
    relleno: '#E2E8F0',
    tinta: '#334155',
  },
  SERVICIOS: {
    techo: '#3DA578',
    muroIzq: '#2D855F',
    muroDer: '#1F6346',
    relleno: '#D1FAE5',
    tinta: '#065F46',
  },
  COMIDA: {
    techo: '#D9A338',
    muroIzq: '#B88524',
    muroDer: '#8F6417',
    relleno: '#FEF3C7',
    tinta: '#92400E',
  },
  BANOS: {
    techo: '#4BA3C7',
    muroIzq: '#3783A3',
    muroDer: '#25627D',
    relleno: '#E0F2FE',
    tinta: '#075985',
  },
  DEPORTES: {
    techo: '#5B9F55',
    muroIzq: '#478242',
    muroDer: '#366632',
    relleno: '#ECFCCB',
    tinta: '#3F6212',
  },
  ESTACIONAMIENTO: {
    techo: '#7D8896',
    muroIzq: '#64707E',
    muroDer: '#4E5866',
    relleno: '#F1F5F9',
    tinta: '#475569',
  },
};

export const COLORES_PLANO = {
  fondo: '#F1F4F7',
  terreno: '#DCEAD7',
  camineria: '#ECEAE2',
  camineriaBorde: '#D3CEC2',
  avenida: '#C8D0D8',
  quebrada: '#5BB5E0',
  quebradaOrilla: '#AEDBF0',
  borde: '#FFFFFF',
  seleccion: '#0D4D98',
  seleccionTinta: '#FFFFFF',
} as const;
