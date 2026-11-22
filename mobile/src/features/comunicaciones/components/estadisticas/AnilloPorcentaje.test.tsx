import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Circle, Stop } from 'react-native-svg';

import { AnilloPorcentaje } from './AnilloPorcentaje';

function montar(porcentaje: number | null): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <AnilloPorcentaje
        titulo="Lectura"
        porcentaje={porcentaje}
        detalle="30 de 60 notificados"
        color="#0D4D98"
        colorSecundario="#1B66C2"
        colorPista="#D4E4F7"
        tamano={108}
        animar={false}
      />,
    );
  });
  return arbol;
}

function texto(arbol: ReactTestRenderer): string {
  return JSON.stringify(arbol.toJSON());
}

describe('AnilloPorcentaje', () => {
  it('muestra el título encima de la gráfica, el porcentaje final y su pista', () => {
    const arbol = montar(50);
    const json = texto(arbol);
    const circulos = arbol.root.findAllByType(Circle);
    const stops = arbol.root.findAllByType(Stop);

    expect(json).toContain('50,0%');
    expect(json).toContain('Lectura');
    expect(json).toContain('30 de 60 notificados');
    expect(json.indexOf('Lectura')).toBeLessThan(json.indexOf('RNSVGSvgView'));
    expect(circulos).toHaveLength(3);
    expect(circulos[0]?.props.stroke).toBe('#D4E4F7');
    expect(circulos[1]?.props.stroke).toBe('#0D4D98');
    expect(stops.map((s) => s.props.stopColor)).toEqual(['#0D4D98', '#1B66C2']);
  });

  it('en cero o sin denominador muestra solo la pista sin punto ni arco', () => {
    for (const valor of [0, null] as const) {
      const arbol = montar(valor);
      const json = texto(arbol);
      const circulos = arbol.root.findAllByType(Circle);

      expect(json).toContain(valor === null ? '—' : '0,0%');
      expect(circulos).toHaveLength(1);
      expect(circulos[0]?.props.stroke).toBe('#D4E4F7');
    }
  });

  it('expone una etiqueta accesible con el valor final', () => {
    const arbol = montar(66.666);
    const nodo = arbol.root.findByProps({
      accessibilityLabel: 'Lectura: 66,7%. 30 de 60 notificados',
    });
    expect(nodo).toBeTruthy();
  });
});
