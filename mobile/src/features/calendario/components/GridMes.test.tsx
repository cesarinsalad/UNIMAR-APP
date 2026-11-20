import { StyleSheet } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { PressableScale } from '@/shared/ui/PressableScale';
import { PALETA_CALENDARIO_UNIMAR, colors, type TipoEventoCalendario } from '@/shared/ui/theme';
import { desdeClave, matrizMes } from '../calendario-calculo';
import { FiltroTiposCalendario } from './FiltroTiposCalendario';
import { GridMes, type InfoDia } from './GridMes';

jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
  };
});

const HOY = new Date(2026, 10, 19); // 19 de noviembre de 2026
const SEMANAS = matrizMes(2026, 10, HOY);

function crearPuntos(): Map<string, InfoDia> {
  return new Map<string, InfoDia>([
    ['2026-11-17', { tipos: ['CAMPUS'], cantidad: 1 }],
    ['2026-11-20', { tipos: ['CAMPUS', 'PERSONAL'], cantidad: 2 }],
    ['2026-11-27', { tipos: ['DECANATO'], cantidad: 1 }],
    ['2026-11-28', { tipos: ['INSTITUCIONAL'], cantidad: 1 }],
  ]);
}

function etiquetaBase(clave: string): string {
  return desdeClave(clave).toLocaleDateString('es-VE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function buscarCelda(arbol: ReactTestRenderer, clave: string): ReactTestInstance {
  const prefijo = etiquetaBase(clave);
  return arbol.root.find(
    (nodo) =>
      nodo.props.accessibilityRole === 'button' &&
      typeof nodo.props.accessibilityLabel === 'string' &&
      nodo.props.accessibilityLabel.startsWith(prefijo) &&
      typeof nodo.props.onPress === 'function',
  );
}

function circuloDeCelda(celda: ReactTestInstance) {
  return celda.find((n) => {
    if (typeof n.type !== 'string') return false;
    const flat = StyleSheet.flatten(n.props.style);
    return Boolean(flat && 'aspectRatio' in flat && flat.width === '88%');
  });
}

function textoDeCelda(celda: ReactTestInstance) {
  return celda.find(
    (n) =>
      typeof n.type === 'string' &&
      typeof n.props.children === 'string' &&
      /^\d{2}$/.test(n.props.children),
  );
}

function puntosDeCelda(celda: ReactTestInstance): ReactTestInstance[] {
  const fila = celda.find(
    (n) => typeof n.type === 'string' && n.props.pointerEvents === 'none',
  );
  return fila.findAll((n) => {
    if (typeof n.type !== 'string') return false;
    const flat = StyleSheet.flatten(n.props.style);
    return Boolean(flat && flat.width === 4 && flat.height === 4);
  });
}

function montarGrid(tipoDestacado: TipoEventoCalendario | null, seleccionado = '2026-11-27') {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <GridMes
        semanas={SEMANAS}
        puntos={crearPuntos()}
        seleccionado={seleccionado}
        tipoDestacado={tipoDestacado}
        onSeleccionar={jest.fn()}
      />,
    );
  });
  return arbol;
}

describe('GridMes — resaltado por tipo de evento', () => {
  it('sin filtro conserva el comportamiento base (hoy en surfaceBlue, días normales blancos)', () => {
    const arbol = montarGrid(null);

    const celdaHoy = buscarCelda(arbol, '2026-11-19');
    const estiloHoy = StyleSheet.flatten(circuloDeCelda(celdaHoy)!.props.style);
    expect(estiloHoy.backgroundColor).toBe(colors.brand.surfaceBlue);
    expect(StyleSheet.flatten(textoDeCelda(celdaHoy).props.style).color).toBe(colors.brand.primary);

    const celdaCampus = buscarCelda(arbol, '2026-11-20');
    const estiloCampus = StyleSheet.flatten(circuloDeCelda(celdaCampus)!.props.style);
    expect(estiloCampus.backgroundColor).toBe(colors.bg.surface);
    expect(celdaCampus.props.accessibilityLabel).not.toContain('resaltado');
  });

  it('con tipoDestacado="CAMPUS" rellena fechas coincidentes con bgResaltado y añade "resaltado" en a11y', () => {
    const arbol = montarGrid('CAMPUS');

    const celdaCampus = buscarCelda(arbol, '2026-11-20');
    const estiloCirculo = StyleSheet.flatten(circuloDeCelda(celdaCampus)!.props.style);
    expect(estiloCirculo.backgroundColor).toBe(PALETA_CALENDARIO_UNIMAR.CAMPUS.bgResaltado);
    expect(StyleSheet.flatten(textoDeCelda(celdaCampus).props.style).color).toBe(
      PALETA_CALENDARIO_UNIMAR.CAMPUS.textoResaltado,
    );
    expect(celdaCampus.props.accessibilityLabel).toContain('resaltado');

    // Día con 2 tipos: CAMPUS queda a opacidad completa y PERSONAL se atenúa a 0.25.
    const dots = puntosDeCelda(celdaCampus);
    expect(dots).toHaveLength(2);
    const estiloDotCampus = StyleSheet.flatten(dots[0]!.props.style);
    const estiloDotPersonal = StyleSheet.flatten(dots[1]!.props.style);
    expect(estiloDotCampus.backgroundColor).toBe(PALETA_CALENDARIO_UNIMAR.CAMPUS.color);
    expect(estiloDotCampus.opacity).toBeUndefined();
    expect(estiloDotPersonal.backgroundColor).toBe(PALETA_CALENDARIO_UNIMAR.PERSONAL.color);
    expect(estiloDotPersonal.opacity).toBe(0.25);
  });

  it('"hoy" no coincidente pasa a bg.sunken cuando hay filtro activo (ej. INSTITUCIONAL)', () => {
    const arbol = montarGrid('INSTITUCIONAL');

    const celdaHoy = buscarCelda(arbol, '2026-11-19');
    const estiloHoy = StyleSheet.flatten(circuloDeCelda(celdaHoy)!.props.style);
    expect(estiloHoy.backgroundColor).toBe(colors.bg.sunken);
    expect(estiloHoy.backgroundColor).not.toBe(colors.brand.surfaceBlue);
    expect(StyleSheet.flatten(textoDeCelda(celdaHoy).props.style).color).toBe(colors.text.secondary);

    const celdaInst = buscarCelda(arbol, '2026-11-28');
    expect(StyleSheet.flatten(circuloDeCelda(celdaInst)!.props.style).backgroundColor).toBe(
      PALETA_CALENDARIO_UNIMAR.INSTITUCIONAL.bgResaltado,
    );
  });

  it('atenúa texto de días del mes sin coincidencia y conserva borde azul de selección', () => {
    const arbol = montarGrid('CAMPUS', '2026-11-27');

    // Día normal sin eventos del tipo destacado
    const celdaNormal = buscarCelda(arbol, '2026-11-24');
    expect(StyleSheet.flatten(textoDeCelda(celdaNormal).props.style).color).toBe(
      colors.text.placeholder,
    );

    // Día seleccionado sin coincidencia mantiene el anillo azul 2px
    const celdaSeleccionada = buscarCelda(arbol, '2026-11-27');
    const estiloSel = StyleSheet.flatten(circuloDeCelda(celdaSeleccionada)!.props.style);
    expect(estiloSel.borderWidth).toBe(2);
    expect(estiloSel.borderColor).toBe(colors.brand.primary);
    expect(StyleSheet.flatten(textoDeCelda(celdaSeleccionada).props.style).color).toBe(
      colors.text.primary,
    );
  });
});

describe('FiltroTiposCalendario', () => {
  function montarFiltro(seleccionado: TipoEventoCalendario | null, dias = 2, onCambiar = jest.fn()) {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <FiltroTiposCalendario
          seleccionado={seleccionado}
          diasCoincidentes={dias}
          onCambiar={onCambiar}
        />,
      );
    });
    return { arbol, onCambiar };
  }

  function botones(arbol: ReactTestRenderer) {
    return arbol.root.findAll(
      (n) =>
        n.type === PressableScale &&
        n.props.accessibilityRole === 'button' &&
        typeof n.props.onPress === 'function',
    );
  }

  it('renderiza las 5 píldoras y activa/desactiva al tocarlas sin mostrar franja cuando es null', () => {
    const { arbol, onCambiar } = montarFiltro(null);
    const btns = botones(arbol);
    expect(btns).toHaveLength(5);

    const textos = arbol.root
      .findAll((n) => typeof n.props.children === 'string')
      .map((n) => n.props.children as string);
    expect(textos).not.toContain('Ver todos');

    // Tocar Campus (índice 1)
    act(() => {
      btns[1]!.props.onPress();
    });
    expect(onCambiar).toHaveBeenCalledWith('CAMPUS');
  });

  it('muestra la franja de resumen y "Ver todos" cuando hay tipo activo y permite limpiar', () => {
    const { arbol, onCambiar } = montarFiltro('CAMPUS', 2);
    const btns = botones(arbol);
    // 5 píldoras + botón "Ver todos"
    expect(btns).toHaveLength(6);

    const textos = arbol.root
      .findAll((n) => typeof n.props.children === 'string')
      .map((n) => n.props.children as string);
    expect(textos).toContain('Resaltando Campus · 2 días este mes');
    expect(textos).toContain('Ver todos');

    // Tocar la píldora activa (Campus) limpia el filtro
    act(() => {
      btns[1]!.props.onPress();
    });
    expect(onCambiar).toHaveBeenLastCalledWith(null);

    // Tocar "Ver todos" limpia el filtro
    const btnVerTodos = btns.find(
      (b) => b.props.accessibilityLabel === 'Ver todos los tipos de evento',
    )!;
    act(() => {
      btnVerTodos.props.onPress();
    });
    expect(onCambiar).toHaveBeenLastCalledWith(null);
  });
});
